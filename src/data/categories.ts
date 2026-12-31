import type { Item } from '../game/engine';

export interface CategoryInfo {
  id: string;
  name: string;
  /** Do 10 znaków, na kafelek planszy. Brak oznacza, że mieści się pełna nazwa. */
  shortName?: string;
  count: number;
}

export interface Category {
  id: string;
  name: string;
  items: Item[];
}

async function getJson<T>(file: string): Promise<T> {
  const response = await fetch(`${import.meta.env.BASE_URL}kategorie/${file}`);
  if (!response.ok) throw new Error(`Nie udało się pobrać ${file}: ${response.status}`);
  return (await response.json()) as T;
}

/** Oddziela numer kopii od identyfikatora kategorii próbnej, np. "sporty~2". */
const COPY = '~';

export const loadCategoryList = () => getJson<CategoryInfo[]>('index.json');
export const loadCategory = (id: string) => getJson<Category>(`${id.split(COPY)[0]}.json`);

/** Plansza próbna: powiela kategorie, dopóki jest ich mniej, niż wymaga plansza. */
export const withCopies = (list: readonly CategoryInfo[], needed: number): CategoryInfo[] =>
  Array.from({ length: Math.max(list.length, needed) }, (_, i) => {
    const category = list[i % list.length]!;
    const copy = Math.floor(i / list.length) + 1;
    if (copy === 1) return category;
    return {
      ...category,
      id: `${category.id}${COPY}${copy}`,
      name: `${category.name} ${copy}`,
      shortName: `${category.shortName ?? category.name} ${copy}`,
    };
  });

/** Do czasu importu zdjęć pole image może zawierać emoji. */
export const isPhoto = (image: string): boolean => image.endsWith('.webp');
export const photoUrl = (image: string): string => `${import.meta.env.BASE_URL}${image}`;

/** Wczytuje zdjęcia z wyprzedzeniem, żeby gracz nie tracił czasu na wolnym internecie. */
export function preload(images: readonly string[]): void {
  for (const image of images) {
    if (isPhoto(image)) new Image().src = photoUrl(image);
  }
}
