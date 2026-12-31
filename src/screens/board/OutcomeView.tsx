import type { Outcome } from '../../board/game';
import { Spark } from '../../shared/Spark';
import ui from '../../shared/ui.module.css';
import { PlayerBadge } from './PlayerBadge';
import styles from './board.module.css';
import { tileCount } from './players';

interface Props {
  outcome: Outcome;
  /** Ustawione, gdy ten pojedynek zakończył całą grę. */
  finalDuels: number | null;
  nameOf: (categoryId: string) => string;
  onContinue: () => void;
}

export function OutcomeView({ outcome, finalDuels, nameOf, onContinue }: Props) {
  const { winner, loser, gained, kept, removed, eliminated, lastAnswer } = outcome;
  const final = finalDuels !== null;
  return (
    <main className={`${ui.screen} ${ui.centered}`}>
      <Spark />
      <div className={styles.versus}>
        <PlayerBadge player={winner} />
      </div>
      <h1>{final ? 'Cała plansza!' : 'Wygrany pojedynek'}</h1>
      <p>Ostatni obrazek: {lastAnswer}.</p>
      {final ? (
        <p>
          Gracz {winner + 1} wygrywa grę. Rozegrane pojedynki: {finalDuels}.
        </p>
      ) : (
        <>
          <p>
            Gracz {winner + 1} przejmuje {tileCount(gained)}. Na połączonym polu zostaje kategoria{' '}
            {nameOf(kept)}.
          </p>
          <p>Z gry odpada kategoria {nameOf(removed)}.</p>
          {eliminated && <p>Gracz {loser + 1} nie ma już kafelków i odpada.</p>}
        </>
      )}
      <button type="button" className={ui.primary} onClick={onContinue}>
        {final ? 'Zakończ grę' : 'Wróć do planszy'}
      </button>
    </main>
  );
}
