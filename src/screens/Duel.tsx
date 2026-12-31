import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { preload } from '../data/categories';
import {
  createGame,
  currentItem,
  other,
  reduce,
  type Attempt,
  type Item,
  type Player,
} from '../game/engine';
import { freshWords } from '../game/freshWords';
import { matches, toKey, words } from '../game/matcher';
import { useGameClock } from '../hooks/useGameClock';
import { useSpeech, type Heard } from '../hooks/useSpeech';
import { useWakeLock } from '../hooks/useWakeLock';
import { vibrate } from '../shared/vibrate';
import { Countdown } from './Countdown';
import { DuelView } from './DuelView';
import { Flash, type FlashKind } from './Flash';
import { MicPrompt } from './MicPrompt';
import { Paused } from './Paused';
import { Result } from './Result';
import { ROLE } from './labels';

const NOTHING: Heard = { utterance: '', texts: [] };
const acceptedFor = (item: Item) => [item.answer, ...item.synonyms];

/** Bieżące zdjęcie i trzy następne. */
const PRELOADED = 4;

/** Podwójne dotknięcie nie może zaliczyć także zdjęcia rywala. */
const TAP_GAP_MS = 400;

/** Pas na głos. Żadna odpowiedź nie może zawierać tego słowa ani się od niego zaczynać. */
const PASS_WORD = 'dalej';

interface Props {
  /** Nazwa kategorii, widoczna przez cały pojedynek. */
  category: string;
  deck: readonly Item[];
  /** W co drugim rewanżu zegary zamieniają się stronami. */
  flipped: boolean;
  /** Czas każdego gracza. Bez niego obowiązuje domyślne 45 sekund. */
  seconds?: number;
  /** Podpisy zegarów. Bez nich zegary pokazują role. */
  names?: Record<Player, string>;
  /** Podane, gdy wynik pokazuje rodzic, np. plansza. Wtedy pojedynek nie ma rewanżu. */
  onFinish?: (winner: Player, attempts: readonly Attempt[]) => void;
  onRematch?: () => void;
  onExit: () => void;
}

export function Duel(props: Props) {
  const { category, deck, flipped, seconds, names = ROLE, onFinish, onRematch, onExit } = props;
  const [game, dispatch] = useReducer(reduce, deck, (items) =>
    createGame(items, seconds && seconds * 1000),
  );
  const [lastCorrect, setLastCorrect] = useState<string | null>(null);
  const [flash, setFlash] = useState<{ kind: FlashKind; index: number } | null>(null);
  const [micWanted, setMicWanted] = useState(true);
  const [heard, setHeard] = useState({ index: 0, text: '' });
  const lastTap = useRef(Number.NEGATIVE_INFINITY);
  const latestHeard = useRef(NOTHING);
  const heardBefore = useRef(NOTHING);
  const item = currentItem(game);
  const running = game.phase === 'answering' || game.phase === 'penalty';

  const otherKeys = useMemo(
    () =>
      new Set(
        deck
          .filter((i) => i !== item)
          .flatMap(acceptedFor)
          .map(toKey),
      ),
    [deck, item],
  );

  useGameClock(running, dispatch);
  useWakeLock(running || game.phase === 'waitingForMic');

  const accept = () => {
    lastTap.current = performance.now();
    setLastCorrect(item.answer);
    setFlash({ kind: 'good', index: game.index });
    vibrate(60);
    dispatch({ type: 'ACCEPT', index: game.index });
  };

  const pass = () => {
    setLastCorrect(null);
    setFlash({ kind: 'bad', index: game.index });
    vibrate([40, 60, 40]);
    dispatch({ type: 'PASS' });
  };

  const mic = useSpeech(micWanted && (running || game.phase === 'waitingForMic'), (now) => {
    latestHeard.current = now;
    if (game.phase !== 'answering') return;
    const before = heardBefore.current.utterance === now.utterance ? heardBefore.current.texts : [];
    const texts = now.texts.map((text) => freshWords(text, before));
    setHeard({ index: game.index, text: before.length > 0 ? texts[0]! : now.texts[0]!.trim() });
    if (texts.some((text) => matches(text, acceptedFor(item), otherKeys))) {
      accept();
    } else if (words(texts[0]!).includes(PASS_WORD)) {
      // Tylko najpewniejszy wariant, bo pomyłka kosztuje 3 sekundy.
      pass();
    }
  });

  // Od nowego zdjęcia i od końca odliczania liczą się tylko nowe słowa.
  useEffect(() => {
    heardBefore.current = latestHeard.current;
  }, [game.index, game.phase]);

  useEffect(() => {
    const next = Array.from({ length: PRELOADED }, (_, i) => deck[(game.index + i) % deck.length]!);
    preload(next.map(({ image }) => image));
  }, [deck, game.index]);

  // Odliczanie rusza, gdy mikrofon działa albo wiadomo, że nie zadziała.
  const micDecided = !micWanted || (mic !== 'off' && mic !== 'starting');
  const start = useCallback(() => dispatch({ type: 'START' }), []);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) dispatch({ type: 'PAUSE' });
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const finished = game.phase === 'finished';
  useEffect(() => {
    if (finished) vibrate(400);
  }, [finished]);
  useEffect(() => {
    if (finished) onFinish?.(other(game.active), game.attempts);
  }, [finished, onFinish, game.active, game.attempts]);

  const tapAccept = () => {
    if (performance.now() - lastTap.current >= TAP_GAP_MS) accept();
  };

  if (finished) {
    if (onFinish) return null;
    return <Result game={game} onRematch={onRematch} onExit={onExit} />;
  }
  if (game.phase === 'paused') {
    return <Paused onResume={() => dispatch({ type: 'RESUME' })} onExit={onExit} />;
  }
  if (game.phase === 'waitingForMic') {
    if (micDecided) {
      return <Countdown category={category} player={names[game.active]} onDone={start} />;
    }
    return <MicPrompt onSkip={() => setMicWanted(false)} />;
  }
  return (
    <>
      <DuelView
        category={category}
        game={game}
        flipped={flipped}
        names={names}
        lastCorrect={lastCorrect}
        mic={mic}
        heard={heard.index === game.index ? heard.text : ''}
        onAccept={tapAccept}
        onPass={pass}
        onPause={() => dispatch({ type: 'PAUSE' })}
      />
      {/* Nowy key uruchamia mrugnięcie od początku, także przy szybkich odpowiedziach. */}
      {flash && <Flash key={flash.index} kind={flash.kind} onEnd={() => setFlash(null)} />}
    </>
  );
}
