import type { BoardGame } from '../board/game';
import type { CategoryInfo } from './categories';

export interface SavedBoard {
  categories: readonly CategoryInfo[]; // nazwy są potrzebne także po zmianie listy na serwerze
  game: BoardGame;
}

const KEY = 'blysk-plansza';
/** Zwiększ po każdej zmianie kształtu BoardGame, żeby gra nie wczytała starego zapisu. */
const VERSION = 2;

export function saveBoard(board: SavedBoard): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ version: VERSION, ...board }));
  } catch {
    // Brak miejsca albo tryb prywatny. Gra działa dalej, tylko nie przetrwa zamknięcia karty.
  }
}

export function loadBoard(): SavedBoard | null {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as
      (SavedBoard & { version: number }) | null;
    if (saved?.version !== VERSION) return null;
    const { categories, game } = saved;
    // Gra zapisana przed dodaniem podsumowania nie ma historii, ale można ją dokończyć.
    if (game.stage === 'playing') game.history ??= [];
    return { categories, game };
  } catch {
    return null;
  }
}

export function clearBoard(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Bez dostępu do pamięci nie ma też czego usuwać.
  }
}
