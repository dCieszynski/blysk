import { useState } from 'react';
import { currentOffer, currentQuota, type Draft } from '../../board/draft';
import ui from '../../shared/ui.module.css';
import { PlayerBadge } from './PlayerBadge';
import styles from './board.module.css';

interface Props {
  draft: Draft;
  nameOf: (categoryId: string) => string;
  onConfirm: (chosen: string[]) => void;
  onExit: () => void;
}

/** Wybór jednego gracza. Rodzic daje nowy key dla każdego gracza, więc stan startuje od zera. */
export function DraftView({ draft, nameOf, onConfirm, onExit }: Props) {
  const [ready, setReady] = useState(false);
  const [chosen, setChosen] = useState<string[]>([]);
  const player = draft.picks.length;
  const quota = currentQuota(draft);
  const offer = currentOffer(draft);
  const full = chosen.length === quota;

  if (!ready) {
    return (
      <main className={`${ui.screen} ${ui.centered}`}>
        <div className={styles.versus}>
          <PlayerBadge player={player} />
        </div>
        <h1>Podaj telefon</h1>
        <p>
          Teraz wybiera gracz {player + 1}. Zaznaczy {quota} z {offer.length} wylosowanych
          kategorii.
        </p>
        <button type="button" className={ui.primary} onClick={() => setReady(true)}>
          Pokaż kategorie
        </button>
        <button type="button" className={ui.secondary} onClick={onExit}>
          Wyjdź, gra się zapisze
        </button>
      </main>
    );
  }

  const toggle = (id: string) =>
    setChosen((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]));

  return (
    <main className={`${ui.screen} ${styles.draft}`}>
      <div className={styles.turn}>
        <PlayerBadge player={player} />
        <h1 className={styles.title}>wybiera</h1>
      </div>
      <div className={styles.offer}>
        {offer.map((id) => {
          const checked = chosen.includes(id);
          return (
            <label key={id} className={styles.option}>
              <input
                type="checkbox"
                checked={checked}
                disabled={full && !checked}
                onChange={() => toggle(id)}
              />
              <span>{nameOf(id)}</span>
            </label>
          );
        })}
      </div>
      <div className={styles.footer}>
        <p aria-live="polite">
          Wybrano {chosen.length} z {quota}
        </p>
        <button
          type="button"
          className={ui.primary}
          disabled={!full}
          onClick={() => onConfirm(chosen)}
        >
          Zatwierdź
        </button>
      </div>
    </main>
  );
}
