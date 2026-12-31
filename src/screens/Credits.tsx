import { useEffect, useState } from 'react';
import {
  loadCategory,
  loadCategoryList,
  type Category,
  type CategoryInfo,
} from '../data/categories';
import ui from '../shared/ui.module.css';
import styles from './Credits.module.css';

export function Credits({ onBack }: { onBack: () => void }) {
  const [list, setList] = useState<CategoryInfo[]>([]);
  const [chosen, setChosen] = useState<string | null>(null);
  const [category, setCategory] = useState<Category | null>(null);
  const [failed, setFailed] = useState(false);
  const selected = chosen ?? list[0]?.id;

  useEffect(() => {
    let current = true;
    loadCategoryList().then(
      (all) => {
        if (current) setList(all);
      },
      () => {
        if (current) setFailed(true);
      },
    );
    return () => {
      current = false;
    };
  }, []);

  useEffect(() => {
    if (!selected) return;
    let current = true;
    loadCategory(selected).then(
      (loaded) => {
        if (!current) return;
        setCategory(loaded);
        setFailed(false);
      },
      () => {
        if (current) setFailed(true);
      },
    );
    return () => {
      current = false;
    };
  }, [selected]);

  return (
    <main className={`${ui.screen} ${styles.credits}`}>
      <h1>Autorzy zdjęć</h1>
      <p>Zdjęcia pochodzą z Wikimedia Commons. Zostały zmniejszone i zapisane w innym formacie.</p>
      {list.length > 0 && (
        <select
          className={ui.select}
          aria-label="Kategoria"
          value={selected}
          onChange={(event) => setChosen(event.target.value)}
        >
          {list.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      )}
      {failed && <p role="alert">Nie udało się pobrać listy. Sprawdź internet.</p>}
      {/* Nowy key przewija listę na początek po zmianie kategorii. */}
      <ul key={category?.id} className={styles.list} tabIndex={0} aria-label="Zdjęcia i autorzy">
        {category?.items.map(
          ({ answer, credit }) =>
            credit && (
              <li key={answer}>
                <a href={credit.source} target="_blank" rel="noreferrer">
                  {answer}
                </a>
                : {credit.author},{' '}
                {credit.licenseUrl ? (
                  <a href={credit.licenseUrl} target="_blank" rel="noreferrer">
                    {credit.license}
                  </a>
                ) : (
                  credit.license
                )}
              </li>
            ),
        )}
      </ul>
      <button type="button" className={ui.primary} onClick={onBack}>
        Wróć
      </button>
    </main>
  );
}
