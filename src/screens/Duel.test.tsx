import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Item } from '../game/engine';
import { Duel } from './Duel';

const deck: Item[] = ['pies', 'żółw', 'krowa'].map((answer) => ({
  answer,
  synonyms: [],
  image: `obrazek ${answer}`,
}));

const noop = () => {};
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const tap = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

beforeEach(() => {
  vi.useFakeTimers();
  render(<Duel category="Zwierzęta" deck={deck} flipped={false} onRematch={noop} onExit={noop} />);
  wait(3_000); // odliczanie
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

test('kategoria jest widoczna przez cały pojedynek', () => {
  expect(screen.getByText('Zwierzęta')).toBeTruthy();
  tap('Zalicz');
  expect(screen.getByText('Zwierzęta')).toBeTruthy();
});

test('Zalicz pokazuje następny obrazek', () => {
  tap('Zalicz');
  expect(screen.getByText('Dobrze: pies')).toBeTruthy();
  expect(screen.getByText('obrazek żółw')).toBeTruthy();
});

test('podwójne dotknięcie zalicza tylko jeden obrazek', () => {
  tap('Zalicz');
  tap('Zalicz');
  expect(screen.getByText('obrazek żółw')).toBeTruthy();
});

test('Dalej pokazuje odpowiedź, a po karze nowy obrazek', () => {
  tap('Dalej (3 s)');
  expect(screen.getByText('pies')).toBeTruthy();
  wait(3_200);
  expect(screen.getByText('obrazek żółw')).toBeTruthy();
});

test('koniec czasu pokazuje zwycięzcę', () => {
  wait(46_000);
  expect(screen.getByRole('heading', { name: 'Wygrywa wyzwany' })).toBeTruthy();
});

test('pauza zatrzymuje zegar', () => {
  tap('Pauza');
  wait(60_000);
  tap('Wznów');
  wait(3_000);
  expect(screen.getAllByText('45')).toHaveLength(2);
});

test('rogi mrugają na zielono po dobrej odpowiedzi i na czerwono po pasie', () => {
  const flash = (kind: string) => document.querySelector(`[data-flash="${kind}"]`);
  expect(flash('good')).toBeNull();
  tap('Zalicz');
  expect(flash('good')).toBeTruthy();
  tap('Dalej (3 s)');
  expect(flash('bad')).toBeTruthy();
  expect(flash('good')).toBeNull();
});
