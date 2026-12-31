import { useState } from 'react';
import { DUEL_SECONDS, maxDuels, type BoardSettings } from '../../board/game';
import { PLAYER_COUNTS, SIZES } from '../../board/layout';
import ui from '../../shared/ui.module.css';
import styles from './board.module.css';

interface Props {
  replacesSaved: boolean;
  onStart: (settings: BoardSettings) => void;
  onExit: () => void;
}

export function NewBoard({ replacesSaved, onStart, onExit }: Props) {
  const [players, setPlayers] = useState<number>(2);
  const [size, setSize] = useState<number>(5);
  const [seconds, setSeconds] = useState<number>(45);
  const duels = maxDuels(size);
  const minutes = Math.ceil((duels * 2 * seconds) / 60);

  return (
    <main className={ui.screen}>
      <h1>Plansza</h1>
      <p>Wybierzcie kategorie, wyzywajcie sąsiadów i przejmijcie wszystkie pola.</p>
      <Choice
        legend="Ilu graczy?"
        name="players"
        options={PLAYER_COUNTS}
        value={players}
        onChange={setPlayers}
      />
      <Choice
        legend="Rozmiar planszy"
        name="size"
        options={SIZES}
        value={size}
        label={(n) => `${n} × ${n}`}
        onChange={setSize}
      />
      <Choice
        legend="Czas gracza w pojedynku"
        name="seconds"
        options={DUEL_SECONDS}
        value={seconds}
        label={(n) => `${n} s`}
        onChange={setSeconds}
      />
      <p aria-live="polite">
        Najwyżej {duels} pojedynków i {minutes} minut na zegarach.
      </p>
      {replacesSaved && <p>Nowa gra zastąpi zapisaną planszę.</p>}
      <button
        type="button"
        className={ui.primary}
        onClick={() => onStart({ players, size, seconds })}
      >
        Losuj planszę
      </button>
      <button type="button" className={ui.secondary} onClick={onExit}>
        Wróć
      </button>
    </main>
  );
}

interface ChoiceProps {
  legend: string;
  name: string;
  options: readonly number[];
  value: number;
  label?: (option: number) => string;
  onChange: (option: number) => void;
}

function Choice({ legend, name, options, value, label = String, onChange }: ChoiceProps) {
  return (
    <fieldset className={styles.counts}>
      <legend>{legend}</legend>
      {options.map((option) => (
        <label key={option} className={styles.count}>
          <input
            type="radio"
            name={name}
            value={option}
            checked={option === value}
            onChange={() => onChange(option)}
          />
          {label(option)}
        </label>
      ))}
    </fieldset>
  );
}
