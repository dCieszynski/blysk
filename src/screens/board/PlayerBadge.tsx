import { PlayerMark } from './PlayerMark';
import styles from './board.module.css';
import { colorOf, playerName } from './players';

export function PlayerBadge({ player }: { player: number }) {
  return (
    <span className={styles.badge} style={{ background: colorOf(player) }}>
      <PlayerMark player={player} className={styles.mark} />
      {playerName(player)}
    </span>
  );
}
