import { expect, test } from 'vitest';
import { createLayout, PLAYER_COUNTS, quotas, SIZES } from './layout';

test('podział kafelków', () => {
  expect(PLAYER_COUNTS.map((players) => quotas(players, 25))).toEqual([
    [13, 12],
    [9, 8, 8],
    [7, 6, 6, 6],
    [5, 5, 5, 5, 5],
  ]);
  expect(quotas(5, 16)).toEqual([4, 3, 3, 3, 3]);
});

for (const size of SIZES) {
  test(`1000 układów ${size} × ${size} dla każdej liczby graczy: równy podział, różni sąsiedzi`, () => {
    for (const players of PLAYER_COUNTS) {
      for (let n = 0; n < 1000; n++) {
        const layout = createLayout(players, size, Math.random);
        const counts = Array.from(
          { length: players },
          (_, p) => layout.filter((o) => o === p).length,
        );
        expect(counts.sort((a, b) => b - a)).toEqual(quotas(players, size * size));
        const touching = layout.some(
          (owner, i) =>
            (i % size < size - 1 && layout[i + 1] === owner) || layout[i + size] === owner,
        );
        expect(touching).toBe(false);
      }
    }
  });
}
