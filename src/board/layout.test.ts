import { expect, test } from 'vitest';
import { createLayout, PLAYER_COUNTS, quotas, SIZE, TILES } from './layout';

test('podział kafelków', () => {
  expect(PLAYER_COUNTS.map(quotas)).toEqual([
    [13, 12],
    [9, 8, 8],
    [7, 6, 6, 6],
    [5, 5, 5, 5, 5],
  ]);
});

test('1000 układów dla każdej liczby graczy: równy podział i różni sąsiedzi', () => {
  for (const players of PLAYER_COUNTS) {
    for (let n = 0; n < 1000; n++) {
      const layout = createLayout(players, Math.random);
      const counts = Array.from(
        { length: players },
        (_, p) => layout.filter((o) => o === p).length,
      );
      expect(counts.sort((a, b) => b - a)).toEqual(quotas(players));
      const touching = layout.some(
        (owner, i) =>
          (i % SIZE < SIZE - 1 && layout[i + 1] === owner) ||
          (i + SIZE < TILES && layout[i + SIZE] === owner),
      );
      expect(touching).toBe(false);
    }
  }
});
