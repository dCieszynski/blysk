import { useEffect, useReducer, useRef, useState } from 'react';
import { createGame, currentItem, reduce, type Item } from '../game/engine';
import { useGameClock } from '../hooks/useGameClock';
import { DuelView } from './DuelView';
import { Paused } from './Paused';
import { Result } from './Result';

/** Podwójne dotknięcie nie może zaliczyć także zdjęcia rywala. */
const TAP_GAP_MS = 400;

interface Props {
  deck: readonly Item[];
  /** W co drugim rewanżu zegary zamieniają się stronami. */
  flipped: boolean;
  onRematch: () => void;
  onExit: () => void;
}

export function Duel({ deck, flipped, onRematch, onExit }: Props) {
  const [game, dispatch] = useReducer(reduce, deck, createGame);
  const [lastCorrect, setLastCorrect] = useState<string | null>(null);
  const lastTap = useRef(Number.NEGATIVE_INFINITY);
  const item = currentItem(game);

  useGameClock(game.phase === 'answering' || game.phase === 'penalty', dispatch);

  // Mikrofon dojdzie w kolejnym kroku i wtedy to on będzie uruchamiał zegar.
  useEffect(() => {
    if (game.phase === 'waitingForMic') dispatch({ type: 'START' });
  }, [game.phase]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) dispatch({ type: 'PAUSE' });
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const accept = () => {
    const now = performance.now();
    if (now - lastTap.current < TAP_GAP_MS) return;
    lastTap.current = now;
    setLastCorrect(item.answer);
    dispatch({ type: 'ACCEPT', index: game.index });
  };

  const pass = () => {
    setLastCorrect(null);
    dispatch({ type: 'PASS' });
  };

  if (game.phase === 'finished') {
    return <Result game={game} onRematch={onRematch} onExit={onExit} />;
  }
  if (game.phase === 'paused') {
    return <Paused onResume={() => dispatch({ type: 'RESUME' })} onExit={onExit} />;
  }
  return (
    <DuelView
      game={game}
      flipped={flipped}
      lastCorrect={lastCorrect}
      onAccept={accept}
      onPass={pass}
      onPause={() => dispatch({ type: 'PAUSE' })}
    />
  );
}
