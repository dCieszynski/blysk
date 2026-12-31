import { useSyncExternalStore } from 'react';

// Zdarzenie Chrome, którego nie ma w standardowych typach.
interface InstallEvent extends Event {
  prompt(): Promise<unknown>;
}

let saved: InstallEvent | null = null;
const listeners = new Set<() => void>();

const save = (event: InstallEvent | null) => {
  saved = event;
  for (const listener of listeners) listener();
};

/** Wywołaj raz przy starcie: przeglądarka zgłasza gotowość, zanim pojawi się ekran. */
export function watchInstall(): void {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    save(event as InstallEvent);
  });
  window.addEventListener('appinstalled', () => save(null));
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** Funkcja otwierająca okno instalacji albo null, gdy instalacja jest niedostępna. */
export function useInstall(): (() => void) | null {
  const event = useSyncExternalStore(subscribe, () => saved);
  if (!event) return null;
  return () => {
    save(null); // jedno zdarzenie pozwala zapytać tylko raz
    void event.prompt();
  };
}
