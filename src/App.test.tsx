import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { App } from './App';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test('ekran startowy pokazuje pobrane kategorie', async () => {
  const list = [{ id: 'zwierzeta', name: 'Zwierzęta', count: 30 }];
  vi.stubGlobal('fetch', () => Promise.resolve(Response.json(list)));
  render(<App />);
  expect(await screen.findByText('Zwierzęta')).toBeTruthy();
});

test('brak internetu pokazuje komunikat i przycisk ponowienia', async () => {
  vi.stubGlobal('fetch', () => Promise.reject(new Error('offline')));
  render(<App />);
  expect(await screen.findByRole('button', { name: 'Spróbuj ponownie' })).toBeTruthy();
});
