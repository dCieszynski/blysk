import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { useInstall, watchInstall } from './install';

function Button() {
  const install = useInstall();
  return install && <button onClick={install}>Dodaj</button>;
}

afterEach(cleanup);

test('przycisk instalacji pojawia się dopiero, gdy przeglądarka na to pozwala', () => {
  watchInstall();
  render(<Button />);
  expect(screen.queryByRole('button')).toBeNull();

  const prompt = vi.fn(() => Promise.resolve());
  act(() => {
    window.dispatchEvent(Object.assign(new Event('beforeinstallprompt'), { prompt }));
  });
  fireEvent.click(screen.getByRole('button', { name: 'Dodaj' }));
  expect(prompt).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole('button')).toBeNull();
});
