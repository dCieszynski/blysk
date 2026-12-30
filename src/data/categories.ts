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
