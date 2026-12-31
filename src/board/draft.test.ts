import { expect, test } from 'vitest';
import {
  buildBoard,
  confirmPicks,
  createDraft,
  currentOffer,
  currentQuota,
  isDone,
  MIN_CATEGORIES,
} from './draft';
import { createLayout, PLAYER_COUNTS } from './layout';

const ids = Array.from({ length: MIN_CATEGORIES }, (_, i) => `k${i}`);
const start = (players: number) => createDraft(ids, createLayout(players, 5, Math.random));

test('28 kategorii wystarcza na planszę z 25 różnymi', () => {
  for (const players of PLAYER_COUNTS) {
    let draft = start(players);
    while (!isDone(draft)) {
      const offer = currentOffer(draft);
      expect(offer.length).toBe(currentQuota(draft) + 3);
      draft = confirmPicks(draft, offer.slice(3));
    }
    const board = buildBoard(draft);
    expect(new Set(board.map((tile) => tile.categoryId)).size).toBe(25);
    expect(board.map((tile) => tile.owner)).toEqual(draft.layout);
  }
});

test('niepełny, powtórzony lub obcy wybór niczego nie zmienia', () => {
  const draft = start(5);
  const [a, b, c, d] = currentOffer(draft) as [string, string, string, string];
  expect(confirmPicks(draft, [a, b, c, d])).toBe(draft);
  expect(confirmPicks(draft, [a, b, c, d, d])).toBe(draft);
  expect(confirmPicks(draft, [a, b, c, d, 'k27'])).toBe(draft);
});

test('za mało kategorii', () => {
  expect(() => createDraft(ids.slice(1), createLayout(2, 5, Math.random))).toThrow();
  expect(createDraft(ids.slice(0, 19), createLayout(2, 4, Math.random)).pool).toHaveLength(19);
});
