import { expect, test } from 'vitest';
import { boardStats, type Attempt, type DuelRecord } from './stats';

const hit = (player: number, answer: string, ms: number): Attempt => ({
  player,
  answer,
  ms,
  correct: true,
});
const miss = (player: number): Attempt => ({ player, answer: 'x', ms: 100, correct: false });

const history: DuelRecord[] = [
  { categoryId: 'psy', players: [0, 2], attempts: [hit(0, 'mops', 900), hit(2, 'york', 700)] },
  {
    categoryId: 'ptaki',
    players: [2, 0],
    attempts: [hit(2, 'gil', 1500), hit(0, 'kos', 800), hit(2, 'paw', 650), miss(0)],
  },
  { categoryId: 'miasta', players: [0, 1], attempts: [hit(0, 'rzym', 1200), miss(1)] },
];

test('liczy trafienia, serię, najszybszą odpowiedź i najlepszą kategorię', () => {
  const [first, second, third] = boardStats(history);
  expect(first).toEqual({
    player: 0,
    correct: 3,
    streak: 2, // seria trwa przez dwa pojedynki, a przerywa ją nieudana próba
    fastest: hit(0, 'kos', 800),
    bestCategory: 'psy', // przy remisie wcześniejsza
  });
  expect(second).toEqual({
    player: 1,
    correct: 0,
    streak: 0,
    fastest: null,
    bestCategory: null,
  });
  expect(third).toEqual({
    player: 2,
    correct: 3,
    streak: 3,
    fastest: hit(2, 'paw', 650),
    bestCategory: 'ptaki',
  });
});

test('gra bez pojedynków nie ma podsumowania', () => {
  expect(boardStats([])).toEqual([]);
});
