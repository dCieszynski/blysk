import { expect, test } from 'vitest';
import { distance, matches, toKey } from './matcher';

const none = new Set<string>();

test('znajduje hasło w całym zdaniu', () => {
  expect(matches('to jest chyba Pies!', ['pies'], none)).toBe(true);
});

test('nie wymaga polskich znaków', () => {
  expect(matches('zolw', ['żółw'], none)).toBe(true);
});

test('uznaje synonimy', () => {
  expect(matches('kartofel', ['ziemniak', 'kartofel'], none)).toBe(true);
});

test('łączy i rozdziela słowa', () => {
  expect(matches('hot dog', ['hotdog'], none)).toBe(true);
  expect(matches('hotdog', ['hot dog'], none)).toBe(true);
});

test('wybacza drobny błąd tylko w dłuższych słowach', () => {
  expect(matches('nosorożce', ['nosorożec'], none)).toBe(true);
  expect(matches('koc', ['kot'], none)).toBe(false);
});

test('hasło innego zdjęcia nie jest literówką', () => {
  expect(matches('krowa', ['krowy'], none)).toBe(true);
  expect(matches('krowa', ['krowy'], new Set([toKey('krowa')]))).toBe(false);
});

test('odrzuca ciszę i inne słowa', () => {
  expect(matches('', ['pies'], none)).toBe(false);
  expect(matches('nie wiem', ['pies'], none)).toBe(false);
});

test('liczy odległość między słowami', () => {
  expect(distance('kot', 'kot')).toBe(0);
  expect(distance('kot', 'płot')).toBe(2);
});
