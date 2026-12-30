import { currentItem, type GameState, type Player } from '../game/engine';
import ui from '../shared/ui.module.css';
import styles from './Duel.module.css';
import { Picture } from './Picture';
import { ROLE, toSeconds } from './labels';

interface Props {
  game: GameState;
  flipped: boolean;
  lastCorrect: string | null;
  onAccept: () => void;
  onPass: () => void;
  onPause: () => void;
}

export function DuelView({ game, flipped, lastCorrect, onAccept, onPass, onPause }: Props) {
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
              <span>{ROLE[player]}</span>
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
      <p className={penalty ? styles.answer : styles.hint} aria-live="polite">
        {penalty ? item.answer : 'Powiedz, co widzisz'}
      </p>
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
