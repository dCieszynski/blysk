import { boardStats, type DuelRecord, type PlayerStats } from '../../board/stats';
import type { CategoryInfo } from '../../data/categories';
import ui from '../../shared/ui.module.css';
import { PlayerBadge } from './PlayerBadge';
import { PlayerMark } from './PlayerMark';
import styles from './BoardSummary.module.css';
import { colorOf, playerName } from './players';

interface Props {
  winner: number;
  history: readonly DuelRecord[];
  infoOf: (categoryId: string) => CategoryInfo;
  onRematch: () => void;
  onExit: () => void;
}

const seconds = (ms: number): string => `${(ms / 1000).toFixed(1).replace('.', ',')} s`;

/** Ekran końca gry. Najlepszy wynik w kolumnie jest złoty. */
export function BoardSummary({ winner, history, infoOf, onRematch, onExit }: Props) {
  const stats = boardStats(history);
  const mostCorrect = Math.max(...stats.map(({ correct }) => correct));
  const longest = Math.max(...stats.map(({ streak }) => streak));
  const fastest = stats
    .flatMap((row) => row.fastest ?? [])
    .reduce((a, b) => (b.ms < a.ms ? b : a), { player: -1, answer: '', ms: Infinity });
  const best = (is: boolean) => (is ? styles.best : undefined);

  return (
    <main className={ui.screen}>
      <h1 className={styles.title}>Cała plansza!</h1>
      <div className={styles.winner}>
        <PlayerBadge player={winner} />
        <span>wygrywa grę</span>
      </div>
      <p>Rozegrane pojedynki: {history.length}</p>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">Gracz</th>
            <th scope="col">Trafione</th>
            <th scope="col">Seria</th>
            <th scope="col">Rekord</th>
            <th scope="col">Najlepsza</th>
          </tr>
        </thead>
        <tbody>
          {stats.map((row) => (
            <tr key={row.player}>
              <th scope="row" aria-label={playerName(row.player)}>
                <span className={styles.player} style={{ color: colorOf(row.player) }}>
                  <PlayerMark player={row.player} className={styles.mark} />
                  {row.player + 1}
                </span>
              </th>
              <td className={best(row.correct > 0 && row.correct === mostCorrect)}>
                {row.correct}
              </td>
              <td className={best(row.streak > 0 && row.streak === longest)}>{row.streak}</td>
              <td className={best(recordOf(row) === seconds(fastest.ms))}>{recordOf(row)}</td>
              <td>{row.bestCategory ? shortNameOf(infoOf(row.bestCategory)) : '–'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {fastest.player >= 0 && (
        <p>
          Najszybsza odpowiedź: {fastest.answer}, {seconds(fastest.ms)}, gracz {fastest.player + 1}.
        </p>
      )}
      <div className={styles.actions}>
        <button type="button" className={ui.primary} onClick={onRematch}>
          Rewanż
        </button>
        <button type="button" className={ui.secondary} onClick={onExit}>
          Zakończ grę
        </button>
      </div>
    </main>
  );
}

const recordOf = ({ fastest }: PlayerStats): string => (fastest ? seconds(fastest.ms) : '–');
const shortNameOf = ({ shortName, name }: CategoryInfo): string => shortName ?? name;
