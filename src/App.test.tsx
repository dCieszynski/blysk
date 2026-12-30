import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { App } from './App';

test('ekran startowy pokazuje nazwę gry', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: 'Błysk' })).toBeTruthy();
});
