import { words } from './matcher';

/**
 * Mikrofon oddaje całą wypowiedź od początku, także słowa sprzed zmiany zdjęcia.
 * Funkcja zostawia tylko to, co padło później, żeby stare słowa nie zaliczyły nowego obrazka.
 */
export function freshWords(text: string, before: readonly string[]): string {
  const spoken = words(text);
  let stale = 0;
  for (const old of before) {
    const oldWords = words(old);
    let same = 0;
    while (same < spoken.length && spoken[same] === oldWords[same]) same++;
    stale = Math.max(stale, same);
  }
  return spoken.slice(stale).join(' ');
}
