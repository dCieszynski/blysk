import type { Item } from '../game/engine';

export interface CategoryInfo {
  id: string;
  name: string;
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

export const loadCategoryList = () => getJson<CategoryInfo[]>('index.json');
export const loadCategory = (id: string) => getJson<Category>(`${id}.json`);

/** Do czasu importu zdjęć pole image może zawierać emoji. */
export const isPhoto = (image: string): boolean => image.endsWith('.webp');
export const photoUrl = (image: string): string => `${import.meta.env.BASE_URL}${image}`;

/** Wczytuje zdjęcia z wyprzedzeniem, żeby gracz nie tracił czasu na wolnym internecie. */
export function preload(images: readonly string[]): void {
  for (const image of images) {
    if (isPhoto(image)) new Image().src = photoUrl(image);
  }
}
