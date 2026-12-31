import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { Help } from './Help';

afterEach(cleanup);

test('przełącza tematy i wraca do gry', () => {
  const onBack = vi.fn();
  render(<Help onBack={onBack} />);
  expect(screen.getByText(/Zaczyna wyzywający/)).toBeTruthy();

  fireEvent.click(screen.getByRole('button', { name: 'Plansza' }));
  expect(screen.getByText(/wyzwij sąsiada/)).toBeTruthy();
  expect(screen.queryByText(/Zaczyna wyzywający/)).toBeNull();

  fireEvent.click(screen.getByRole('button', { name: 'Wróć' }));
  expect(onBack).toHaveBeenCalledTimes(1);
});
