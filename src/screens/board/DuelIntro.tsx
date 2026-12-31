import { useState } from 'react';
import ui from '../../shared/ui.module.css';
import { PlayerBadge } from './PlayerBadge';
import styles from './board.module.css';

interface Props {
  challenger: number;
  challenged: number;
  category: string;
  /** Pobiera kategorię i zaczyna pojedynek. Odrzucona obietnica oznacza brak internetu. */
  onStart: () => Promise<void>;
  onCancel: () => void;
}

export function DuelIntro({ challenger, challenged, category, onStart, onCancel }: Props) {
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  const start = async () => {
    setLoading(true);
    setFailed(false);
    try {
      await onStart();
    } catch {
      setFailed(true);
      setLoading(false);
    }
  };

  return (
    <main className={`${ui.screen} ${ui.centered}`}>
      <div className={styles.versus}>
        <PlayerBadge player={challenger} />
        <span>wyzywa</span>
        <PlayerBadge player={challenged} />
      </div>
      <h1>{category}</h1>
      <p>Zaczyna gracz {challenger + 1}. Zegar ruszy po włączeniu mikrofonu.</p>
      {failed && (
        <p className={styles.error} role="alert">
          Nie udało się pobrać kategorii. Sprawdź internet i spróbuj ponownie.
        </p>
      )}
      <button type="button" className={ui.primary} disabled={loading} onClick={() => void start()}>
        Zacznij pojedynek
      </button>
      <button type="button" className={ui.secondary} disabled={loading} onClick={onCancel}>
        Wybierz inne pole
      </button>
    </main>
  );
}
