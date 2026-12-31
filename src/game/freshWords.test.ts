import { expect, test } from 'vitest';
import { freshWords } from './freshWords';

test('pomija słowa sprzed zmiany zdjęcia', () => {
  expect(freshWords('lis wilk kot', ['lis wilk'])).toBe('kot');
  expect(freshWords('lis wilk', ['lis wilk'])).toBe('');
});

test('nowa wypowiedź przechodzi w całości', () => {
  expect(freshWords('to jest pies', [])).toBe('to jest pies');
});
