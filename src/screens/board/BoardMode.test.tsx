import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { loadBoard } from '../../data/savedBoard';
import { BoardMode } from './BoardMode';

const categories = Array.from({ length: 28 }, (_, i) => ({ id: `k${i}`, name: `K${i}`, count: 3 }));
const items = ['pies', 'kot', 'krowa'].map((answer) => ({ answer, synonyms: [], image: answer }));
const tap = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));

function pickAll(players: number) {
  for (let i = 0; i < players; i++) {
    tap('Pokaż kategorie');
    for (const box of screen.getAllByRole<HTMLInputElement>('checkbox')) {
      if (!box.disabled) fireEvent.click(box);
    }
    tap('Zatwierdź');
  }
}

function chooseDuel() {
  // Pierwsze własne pole z ruchem, potem pierwszy dozwolony cel.
  const { game } = loadBoard()!;
  if (game.stage !== 'playing') throw new Error('Plansza jeszcze nie gotowa');
  const own = game.tiles.findIndex((tile) => tile.owner === game.queue[0]);
  const side = Math.sqrt(game.tiles.length);
  const target = own % side < side - 1 ? own + 1 : own - 1;
  const tiles = screen.getAllByRole('button', { name: /^Rząd/ });
  fireEvent.click(tiles[own]!);
  fireEvent.click(tiles[target]!);
  tap('Wyzwij');
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('fetch', () => Promise.resolve(Response.json({ id: 'k', name: 'K', items })));
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

test('od liczby graczy do wyniku pojedynku', async () => {
  render(<BoardMode categories={categories} initial={null} hasSaved={false} onExit={() => {}} />);
  tap('Losuj planszę');
  pickAll(2);
  chooseDuel();
  tap('Zacznij pojedynek');
  await act(async () => {
    await vi.advanceTimersByTimeAsync(10); // pobranie kategorii
  });
  await act(async () => {
    await vi.advanceTimersByTimeAsync(3_000); // odliczanie
  });
  await act(async () => {
    await vi.advanceTimersByTimeAsync(46_000);
  });

  expect(screen.getByRole('heading', { name: 'Wygrany pojedynek' })).toBeTruthy();
  tap('Wróć do planszy');
  expect(screen.getAllByRole('button', { name: /^Rząd/ })).toHaveLength(25);
});

test('zapisana gra wraca do nierozegranego pojedynku', () => {
  render(<BoardMode categories={categories} initial={null} hasSaved={false} onExit={() => {}} />);
  tap('Losuj planszę');
  pickAll(2);
  chooseDuel();
  cleanup();

  const saved = loadBoard()!;
  render(<BoardMode {...saved} initial={saved.game} hasSaved onExit={() => {}} />);
  expect(screen.getByRole('button', { name: 'Zacznij pojedynek' })).toBeTruthy();
});

test('mała plansza i krótszy zegar', async () => {
  render(<BoardMode categories={categories} initial={null} hasSaved={false} onExit={() => {}} />);
  fireEvent.click(screen.getByRole('radio', { name: '4 × 4' }));
  fireEvent.click(screen.getByRole('radio', { name: '30 s' }));
  tap('Losuj planszę');
  pickAll(2);
  expect(screen.getAllByRole('button', { name: /^Rząd/ })).toHaveLength(16);
  chooseDuel();
  tap('Zacznij pojedynek');
  await act(async () => {
    await vi.advanceTimersByTimeAsync(10);
  });
  await act(async () => {
    await vi.advanceTimersByTimeAsync(3_000); // odliczanie
  });
  expect(screen.getAllByText('30')).toHaveLength(2);
});
