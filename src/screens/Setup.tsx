import { useEffect, useState } from 'react';
import { MIN_CATEGORIES } from '../board/draft';
import {
  loadCategory,
  loadCategoryList,
  type Category,
  withCopies,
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
}

export function Setup({ onStart, onBoard, onResumeBoard, onCredits }: Props) {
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
    <main className={ui.screen}>
      <Spark />
      <h1>Błysk</h1>
      <p>
        Nazwij to, co widzisz. Dobra odpowiedź zatrzymuje twój zegar i uruchamia zegar rywala.
        Zaczyna wyzywający.
      </p>
      {onResumeBoard && (
        <button type="button" className={ui.primary} onClick={onResumeBoard}>
          Wróć do zapisanej planszy
        </button>
      )}
      {categories.length > 0 && (
        <>
          <button
            type="button"
            className={ui.secondary}
            onClick={() => onBoard(boardCategories)}
          >
            {onResumeBoard ? 'Nowa plansza' : 'Plansza dla 2–5 graczy'}
          </button>
          {trial && (
            <p className={styles.note}>
              Plansza próbna: kategorii jest {categories.length} z {MIN_CATEGORIES}, więc się
              powtarzają.
            </p>
          )}
        </>
      )}
      {categories.length > 0 && (
        <fieldset className={styles.categories}>
          <legend>Szybki pojedynek: wybierz kategorię</legend>
          {categories.map(({ id, name, count }) => (
            <label key={id} className={styles.category}>
              <input
                type="radio"
                name="category"
                value={id}
                checked={id === selected}
                onChange={() => setChosen(id)}
              />
              <span>{name}</span>
              <small>{count}</small>
            </label>
          ))}
        </fieldset>
      )}
      {failed && (
        <p className={styles.error} role="alert">
          Nie udało się pobrać kategorii. Sprawdź internet i spróbuj ponownie.
        </p>
      )}
      {failed && categories.length === 0 ? (
        <button type="button" className={ui.primary} onClick={retry}>
          Spróbuj ponownie
        </button>
      ) : (
        <button
          type="button"
          className={`${ui.primary} ${styles.start}`}
          disabled={!selected || loading}
          onClick={() => void start()}
        >
          Zacznij pojedynek
        </button>
      )}
      {install && (
        <button type="button" className={ui.secondary} onClick={install}>
          Dodaj Błysk do ekranu telefonu
        </button>
      )}
      <p className={styles.note}>
        {isSpeechSupported()
          ? 'Mowę rozpoznaje przeglądarka i może ją przetwarzać poza telefonem. Gra niczego nie nagrywa.'
          : 'Ta przeglądarka nie rozpoznaje mowy. Aby grać głosem, otwórz stronę w Chrome. Tutaj zagrasz przyciskiem Zalicz.'}
      </p>
      <button type="button" className={styles.link} onClick={onCredits}>
        Autorzy zdjęć
      </button>
    </main>
  );
}
