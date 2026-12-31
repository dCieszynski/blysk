import { currentItem, type GameState, type Player } from '../game/engine';
import type { MicStatus } from '../hooks/useSpeech';
import ui from '../shared/ui.module.css';
import styles from './Duel.module.css';
import { Picture } from './Picture';
import { MIC_MESSAGE, toSeconds } from './labels';

/** Od tylu sekund zegar pulsuje, żeby ponaglić gracza. */
const HURRY_S = 10;

interface Props {
  category: string;
  game: GameState;
  flipped: boolean;
  names: Record<Player, string>;
  lastCorrect: string | null;
  mic: MicStatus;
  heard: string;
  onAccept: () => void;
  onPass: () => void;
  onPause: () => void;
}

export function DuelView(props: Props) {
  const { category, game, flipped, names, lastCorrect, mic, heard } = props;
  const { onAccept, onPass, onPause } = props;
  const item = currentItem(game);
  const penalty = game.phase === 'penalty';
  const order: Player[] = flipped ? [1, 0] : [0, 1];

  return (
    <main className={styles.duel}>
      <div className={styles.clocks}>
        {order.map((player) => {
          const active = player === game.active;
          const seconds = toSeconds(game.remainingMs[player]);
          const running = seconds > HURRY_S ? styles.activeClock : styles.hurryClock;
          return (
            <div key={player} className={active ? running : styles.clock}>
              <span>{names[player]}</span>
              <strong>{seconds}</strong>
              <small>{active ? 'Twoja tura' : 'Czeka'}</small>
            </div>
          );
        })}
      </div>
      <div className={styles.status}>
        <div className={styles.lines}>
          <span className={styles.category}>{category}</span>
          <span aria-live="polite">
            {lastCorrect && (
              // Nowy key powtarza animację po każdej dobrej odpowiedzi.
              <span key={game.index} className={styles.correct}>
                {`Dobrze: ${lastCorrect}`}
              </span>
            )}
          </span>
        </div>
        <button type="button" className={styles.pause} onClick={onPause}>
          Pauza
        </button>
      </div>
      <Picture image={item.image} />
      {penalty ? (
        <p className={styles.answer} role="status">
          {item.answer}
        </p>
      ) : (
        <p className={mic === 'listening' ? styles.hint : styles.warning}>
          {mic === 'listening' && heard ? `Słyszę: ${heard}` : MIC_MESSAGE[mic]}
        </p>
      )}
      <div className={styles.actions}>
        <button type="button" className={ui.secondary} disabled={penalty} onClick={onPass}>
          Dalej (3 s)
        </button>
        <button type="button" className={ui.primary} disabled={penalty} onClick={onAccept}>
          Zalicz
        </button>
      </div>
    </main>
  );
}
