import { useState } from 'react';
import { PLAYER_COUNTS } from '../../board/layout';
import ui from '../../shared/ui.module.css';
import styles from './board.module.css';

interface Props {
  replacesSaved: boolean;
  onStart: (players: number) => void;
  onExit: () => void;
}

export function PlayerCount({ replacesSaved, onStart, onExit }: Props) {
  const [players, setPlayers] = useState<number>(PLAYER_COUNTS[0]);
  return (
    <main className={ui.screen}>
      <h1>Plansza</h1>
      <p>
        Każdy gracz wybiera kategorie na swoje kafelki. Potem wyzywacie sąsiadów na pojedynki.
        Wygrywa ten, kto przejmie całą planszę.
      </p>
      <fieldset className={styles.counts}>
        <legend>Ilu graczy?</legend>
        {PLAYER_COUNTS.map((n) => (
          <label key={n} className={styles.count}>
            <input
              type="radio"
              name="players"
              value={n}
              checked={n === players}
              onChange={() => setPlayers(n)}
            />
            {n}
          </label>
        ))}
      </fieldset>
      <p>Ustalcie, kto jest graczem 1, 2 i tak dalej. Kolejność wyzwań gra wylosuje sama.</p>
      {replacesSaved && <p>Nowa gra zastąpi zapisaną planszę.</p>}
      <button type="button" className={ui.primary} onClick={() => onStart(players)}>
        Losuj planszę
      </button>
      <button type="button" className={ui.secondary} onClick={onExit}>
        Wróć
      </button>
    </main>
  );
}
