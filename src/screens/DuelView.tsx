import { currentItem, type GameState, type Player } from '../game/engine';
import type { MicStatus } from '../hooks/useSpeech';
import ui from '../shared/ui.module.css';
import styles from './Duel.module.css';
import { Picture } from './Picture';
import { MIC_MESSAGE, toSeconds } from './labels';

interface Props {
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
  const { game, flipped, names, lastCorrect, mic, heard, onAccept, onPass, onPause } = props;
  const item = currentItem(game);
  const penalty = game.phase === 'penalty';
  const order: Player[] = flipped ? [1, 0] : [0, 1];

  return (
    <main className={styles.duel}>
      <div className={styles.clocks}>
        {order.map((player) => {
          const active = player === game.active;
          return (
            <div key={player} className={active ? styles.activeClock : styles.clock}>
              <span>{names[player]}</span>
              <strong>{toSeconds(game.remainingMs[player])}</strong>
              <small>{active ? 'Twoja tura' : 'Czeka'}</small>
            </div>
          );
        })}
      </div>
      <div className={styles.status}>
        <span aria-live="polite">{lastCorrect && `Dobrze: ${lastCorrect}`}</span>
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
          Pas (3 s)
        </button>
        <button type="button" className={ui.primary} disabled={penalty} onClick={onAccept}>
          Zalicz
        </button>
      </div>
    </main>
  );
}
