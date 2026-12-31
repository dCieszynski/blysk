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
const say = (transcript: string) => act(() => mic().onresult?.({ results: [[{ transcript }]] }));

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('SpeechRecognition', FakeRecognition);
  render(<Duel deck={deck} flipped={false} onRematch={() => {}} onExit={() => {}} />);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

test('obrazek jest ukryty, dopóki mikrofon nie ruszy', () => {
  expect(screen.queryByText('obrazek pies')).toBeNull();
  act(() => mic().onstart?.());
  expect(screen.getByText('obrazek pies')).toBeTruthy();
});

test('dobra odpowiedź głosem oddaje turę', () => {
  act(() => mic().onstart?.());
  say('to chyba pies');
  expect(screen.getByText('Dobrze: pies')).toBeTruthy();
  expect(screen.getByText('obrazek żółw')).toBeTruthy();
});

test('słowa sprzed zmiany zdjęcia nie zaliczają kolejnego', () => {
  act(() => mic().onstart?.());
  say('żółw pies');
  say('żółw pies');
  expect(screen.getByText('obrazek żółw')).toBeTruthy();
  say('żółw pies żółw');
  expect(screen.getByText('obrazek krowa')).toBeTruthy();
});

test('zablokowany mikrofon nie blokuje gry', () => {
  act(() => mic().onerror?.({ error: 'not-allowed' }));
  expect(screen.getByText('Mikrofon zablokowany. Używaj przycisku Zalicz.')).toBeTruthy();
});

test('można grać bez czekania na mikrofon', () => {
  fireEvent.click(screen.getByRole('button', { name: 'Graj bez mikrofonu' }));
  expect(screen.getByText('obrazek pies')).toBeTruthy();
});

test('po ciszy mikrofon włącza się ponownie', () => {
  act(() => mic().onstart?.());
  act(() => mic().onend?.());
  act(() => vi.advanceTimersByTime(200));
  expect(mic().starts).toBe(2);
});

test('po pauzie to samo słowo znów się liczy', () => {
  act(() => mic().onstart?.());
  say('żółw pies');
  fireEvent.click(screen.getByRole('button', { name: 'Pauza' }));
  fireEvent.click(screen.getByRole('button', { name: 'Wznów' }));
  act(() => mic().onstart?.());
  say('żółw');
  expect(screen.getByText('obrazek krowa')).toBeTruthy();
});
