import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Item } from '../game/engine';
import { Duel } from './Duel';

const deck: Item[] = ['pies', 'żółw', 'krowa'].map((answer) => ({
  answer,
  synonyms: [],
  image: `obrazek ${answer}`,
}));

class FakeRecognition {
  static last: FakeRecognition;
  onstart: (() => void) | null = null;
  onresult: ((event: { results: { transcript: string }[][] }) => void) | null = null;
  onerror: ((event: { error: string }) => void) | null = null;
  onend: (() => void) | null = null;
  starts = 0;
  constructor() {
    FakeRecognition.last = this;
  }
  start() {
    this.starts++;
  }
  abort() {}
}

const mic = () => FakeRecognition.last;
const countdown = () => act(() => vi.advanceTimersByTime(3_000));
const startMic = () => {
  act(() => mic().onstart?.());
  countdown();
};
const say = (transcript: string) => act(() => mic().onresult?.({ results: [[{ transcript }]] }));

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('SpeechRecognition', FakeRecognition);
  render(
    <Duel
      category="Zwierzęta"
      deck={deck}
      flipped={false}
      onRematch={() => {}}
      onExit={() => {}}
    />,
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

test('obrazek jest ukryty, dopóki mikrofon nie ruszy i nie minie odliczanie', () => {
  expect(screen.queryByText('obrazek pies')).toBeNull();
  act(() => mic().onstart?.());
  expect(screen.getByText('3')).toBeTruthy();
  expect(screen.queryByText('obrazek pies')).toBeNull();
  countdown();
  expect(screen.getByText('obrazek pies')).toBeTruthy();
});

test('dobra odpowiedź głosem oddaje turę', () => {
  startMic();
  say('to chyba pies');
  expect(screen.getByText('Dobrze: pies')).toBeTruthy();
  expect(screen.getByText('obrazek żółw')).toBeTruthy();
});

test('słowa sprzed zmiany zdjęcia nie zaliczają kolejnego', () => {
  startMic();
  say('żółw pies');
  say('żółw pies');
  expect(screen.getByText('obrazek żółw')).toBeTruthy();
  say('żółw pies żółw');
  expect(screen.getByText('obrazek krowa')).toBeTruthy();
});

test('zablokowany mikrofon nie blokuje gry', () => {
  act(() => mic().onerror?.({ error: 'not-allowed' }));
  countdown();
  expect(screen.getByText('Mikrofon zablokowany. Używaj przycisku Zalicz.')).toBeTruthy();
});

test('można grać bez czekania na mikrofon', () => {
  fireEvent.click(screen.getByRole('button', { name: 'Graj bez mikrofonu' }));
  countdown();
  expect(screen.getByText('obrazek pies')).toBeTruthy();
});

test('po ciszy mikrofon włącza się ponownie', () => {
  startMic();
  act(() => mic().onend?.());
  act(() => vi.advanceTimersByTime(200));
  expect(mic().starts).toBe(2);
});

test('po pauzie to samo słowo znów się liczy', () => {
  startMic();
  say('żółw pies');
  fireEvent.click(screen.getByRole('button', { name: 'Pauza' }));
  fireEvent.click(screen.getByRole('button', { name: 'Wznów' }));
  startMic();
  say('żółw');
  expect(screen.getByText('obrazek krowa')).toBeTruthy();
});

test('słowa z odliczania się nie liczą', () => {
  act(() => mic().onstart?.());
  say('pies');
  countdown();
  say('pies');
  expect(screen.getByText('obrazek pies')).toBeTruthy();
  say('pies pies');
  expect(screen.getByText('obrazek żółw')).toBeTruthy();
});

test('słowo „dalej” pokazuje odpowiedź, a potem nowy obrazek', () => {
  startMic();
  say('nie wiem dalej');
  expect(screen.getByText('pies')).toBeTruthy();
  act(() => vi.advanceTimersByTime(3_200));
  expect(screen.getByText('obrazek żółw')).toBeTruthy();
  say('nie wiem dalej');
  expect(screen.getByText('obrazek żółw')).toBeTruthy();
  expect(screen.queryByText('żółw')).toBeNull();
});

test('dobra odpowiedź wygrywa ze słowem „dalej”', () => {
  startMic();
  say('pies dalej');
  expect(screen.getByText('Dobrze: pies')).toBeTruthy();
});
