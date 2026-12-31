import { afterEach, expect, test } from 'vitest';
import { createBoardGame } from '../board/game';
import { clearBoard, loadBoard, saveBoard, type SavedBoard } from './savedBoard';

afterEach(() => localStorage.clear());

const categories = Array.from({ length: 28 }, (_, i) => ({
  id: `k${i}`,
  name: `K${i}`,
  count: 50,
}));
const board: SavedBoard = {
  categories,
  game: createBoardGame(
    { players: 3, size: 4, seconds: 30 },
    categories.map(({ id }) => id),
    Math.random,
  ),
};

test('zapis wraca bez zmian, a po usunięciu znika', () => {
  saveBoard(board);
  expect(loadBoard()).toEqual(board);
  clearBoard();
  expect(loadBoard()).toBe(null);
});

test('uszkodzony zapis i inna wersja formatu są pomijane', () => {
  localStorage.setItem('blysk-plansza', '{');
  expect(loadBoard()).toBe(null);
  localStorage.setItem('blysk-plansza', JSON.stringify({ ...board, version: 0 }));
  expect(loadBoard()).toBe(null);
});
