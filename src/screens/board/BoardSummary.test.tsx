import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import { BoardSummary } from './BoardSummary';

afterEach(cleanup);

test('pokazuje wyniki graczy i najszybszą odpowiedź', () => {
  render(
    <BoardSummary
      winner={0}
      history={[
        {
          categoryId: 'psy',
          players: [0, 1],
          attempts: [
            { player: 0, answer: 'mops', ms: 840, correct: true },
            { player: 1, answer: 'york', ms: 2_000, correct: false },
          ],
        },
      ]}
      infoOf={(id) => ({ id, name: 'Rasy psów', shortName: 'Psy', count: 50 })}
      onRematch={() => {}}
      onExit={() => {}}
    />,
  );
  const cells = screen.getAllByRole('cell').map((cell) => cell.textContent);
  expect(cells).toEqual(['1', '1', '0,8 s', 'Psy', '0', '0', '–', '–']);
  expect(screen.getByText('Najszybsza odpowiedź: mops, 0,8 s, gracz 1.')).toBeTruthy();
});
