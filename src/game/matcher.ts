const POLISH: Record<string, string> = {
  ą: 'a',
  ć: 'c',
  ę: 'e',
  ł: 'l',
  ń: 'n',
  ó: 'o',
  ś: 's',
  ź: 'z',
  ż: 'z',
};

export const words = (text: string): string[] =>
  text
    .toLowerCase()
    .replace(/[ąćęłńóśźż]/g, (c) => POLISH[c] ?? c)
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);

export const toKey = (text: string): string => words(text).join('');

const tolerance = (length: number): number => (length <= 4 ? 0 : length <= 7 ? 1 : 2);

export function distance(a: string, b: string): number {
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(previous[j]! + 1, current[j - 1]! + 1, previous[j - 1]! + cost);
    }
    previous = current;
  }
  return previous[b.length]!;
}

/** otherKeys: klucze odpowiedzi do pozostałych zdjęć w kategorii */
export function matches(
  heard: string,
  accepted: readonly string[],
  otherKeys: ReadonlySet<string>,
): boolean {
  const spoken = words(heard);
  return accepted.some((answer) => {
    const size = words(answer).length;
    const target = toKey(answer);
    // Okno o jedno słowo krótsze i dłuższe łapie słowa sklejone lub rozdzielone.
    for (let n = Math.max(1, size - 1); n <= size + 1; n++) {
      for (let i = 0; i + n <= spoken.length; i++) {
        const candidate = spoken.slice(i, i + n).join('');
        if (candidate === target) return true;
        if (otherKeys.has(candidate)) continue;
        if (distance(candidate, target) <= tolerance(target.length)) return true;
      }
    }
    return false;
  });
}
