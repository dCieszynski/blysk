import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { Credits } from './Credits';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test('pokazuje autora i licencję zdjęcia', async () => {
  const credit = { author: 'Jan Testowy', license: 'CC BY 4.0', licenseUrl: 'l', source: 's' };
  const category = {
    id: 'a',
    name: 'Zwierzęta',
    items: [{ answer: 'pies', synonyms: [], image: 'zdjecia/a/1.webp', credit }],
  };
  vi.stubGlobal('fetch', (url: string) =>
    Promise.resolve(Response.json(url.endsWith('index.json') ? [{ id: 'a' }] : category)),
  );
  render(<Credits onBack={() => {}} />);
  expect(await screen.findByText(/Jan Testowy/)).toBeTruthy();
  expect(screen.getByRole('link', { name: 'CC BY 4.0' })).toBeTruthy();
});
