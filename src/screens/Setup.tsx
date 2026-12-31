import { useEffect, useState } from 'react';
import { MIN_CATEGORIES } from '../board/draft';
import {
  loadCategory,
  loadCategoryList,
  withCopies,
  type Category,
  type CategoryInfo,
} from '../data/categories';
import { isSpeechSupported } from '../hooks/useSpeech';
import { useInstall } from '../shared/install';
import { Spark } from '../shared/Spark';
import ui from '../shared/ui.module.css';
import styles from './Setup.module.css';

interface Props {
  onStart: (category: Category) => void;
  onBoard: (categories: CategoryInfo[]) => void;
  /** Podane, gdy istnieje zapisana plansza. */
  onResumeBoard?: () => void;
  onCredits: () => void;
  onHelp: () => void;
}

export function Setup({ onStart, onBoard, onResumeBoard, onCredits, onHelp }: Props) {
  const [categories, setCategories] = useState<CategoryInfo[]>([]);
  const [chosen, setChosen] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const install = useInstall();

  useEffect(() => {
    let current = true;
    loadCategoryList().then(
      (list) => {
        if (current) setCategories(list);
      },
      () => {
        if (current) setFailed(true);
      },
    );
    return () => {
      current = false;
    };
  }, [attempt]);

  const selected = chosen ?? categories[0]?.id;

  const start = async () => {
    if (!selected) return;
    setLoading(true);
    setFailed(false);
    try {
      onStart(await loadCategory(selected));
    } catch {
      setFailed(true);
      setLoading(false);
    }
  };

  const trial = categories.length > 0 && categories.length < MIN_CATEGORIES;
  const boardCategories = trial ? withCopies(categories, MIN_CATEGORIES) : categories;

  const retry = () => {
    setFailed(false);
    setAttempt((n) => n + 1);
  };

  return (
    <main className={`${ui.screen} ${styles.setup}`}>
      <header className={styles.header}>
        <Spark />
        <h1>Błysk</h1>
        <button type="button" className={ui.link} onClick={onHelp}>
          Jak grać?
        </button>
      </header>
      <p className={styles.extra}>Nazwij to, co widzisz, zanim skończy ci się czas.</p>

      {categories.length > 0 && (
        <>
          <section className={styles.card}>
            <h2>Plansza</h2>
            <p className={styles.extra}>2–5 graczy walczy o wszystkie pola.</p>
            {trial && (
              <p className={styles.note}>
                Plansza próbna: kategorii jest {categories.length} z {MIN_CATEGORIES}, więc się
                powtarzają.
              </p>
            )}
            <div className={styles.actions}>
              {onResumeBoard && (
                <button type="button" className={ui.primary} onClick={onResumeBoard}>
                  Kontynuuj
                </button>
              )}
              <button
                type="button"
                className={onResumeBoard ? ui.secondary : ui.primary}
                onClick={() => onBoard(boardCategories)}
              >
                Nowa plansza
              </button>
            </div>
          </section>

          <section className={styles.card}>
            <h2>Szybki pojedynek</h2>
            <select
              className={ui.select}
              aria-label="Kategoria"
              value={selected}
              onChange={(event) => setChosen(event.target.value)}
            >
              {categories.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
            <button
              type="button"
              className={ui.primary}
              disabled={loading}
              onClick={() => void start()}
            >
              Zacznij pojedynek
            </button>
          </section>
        </>
      )}
      {failed && (
        <p className={styles.error} role="alert">
          Nie udało się pobrać kategorii. Sprawdź internet i spróbuj ponownie.
        </p>
      )}
      {failed && categories.length === 0 && (
        <button type="button" className={ui.primary} onClick={retry}>
          Spróbuj ponownie
        </button>
      )}

      <footer className={styles.footer}>
        <p className={styles.note}>
          {isSpeechSupported()
            ? 'Mowę rozpoznaje przeglądarka i może ją przetwarzać poza telefonem. Gra niczego nie nagrywa.'
            : 'Ta przeglądarka nie rozpoznaje mowy. Aby grać głosem, otwórz stronę w Chrome. Tutaj zagrasz przyciskiem Zalicz.'}
        </p>
        <div className={styles.links}>
          <button type="button" className={ui.link} onClick={onCredits}>
            Autorzy zdjęć
          </button>
          {install && (
            <button type="button" className={ui.link} onClick={install}>
              Dodaj do ekranu telefonu
            </button>
          )}
        </div>
      </footer>
    </main>
  );
}
