import { useEffect, useState } from 'react';
import { loadCategory, loadCategoryList, type Category } from '../data/categories';
import ui from '../shared/ui.module.css';
import styles from './Credits.module.css';

const loadAll = async () => {
  const list = await loadCategoryList();
  return Promise.all(list.map(({ id }) => loadCategory(id)));
};

export function Credits({ onBack }: { onBack: () => void }) {
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    loadAll().then(
      (all) => {
        if (current) setCategories(all);
      },
      () => {
        if (current) setFailed(true);
      },
    );
    return () => {
      current = false;
    };
  }, []);

  const withPhotos = categories?.filter(({ items }) => items.some(({ credit }) => credit)) ?? [];

  return (
    <main className={ui.screen}>
      <h1>Autorzy zdjęć</h1>
      <p>Zdjęcia pochodzą z Wikimedia Commons. Zostały zmniejszone i zapisane w innym formacie.</p>
      {failed && <p role="alert">Nie udało się pobrać listy. Sprawdź internet.</p>}
      {categories && withPhotos.length === 0 && <p>Gra nie używa jeszcze zdjęć.</p>}
      {withPhotos.map(({ id, name, items }) => (
        <section key={id} className={styles.category}>
          <h2>{name}</h2>
          <ul>
            {items.map(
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
        </section>
      ))}
      <button type="button" className={ui.primary} onClick={onBack}>
        Wróć
      </button>
    </main>
  );
}
