import { MAX_TILES } from './layout';

export const EXTRA_OFFERS = 3;
/** Tyle kategorii wystarcza na największą planszę: 28. */
export const MIN_CATEGORIES = MAX_TILES + EXTRA_OFFERS;

export interface Tile {
  owner: number;
  categoryId: string;
}

export interface Draft {
  layout: readonly number[]; // właściciele kafelków, wierszami
  quotas: readonly number[]; // ile kategorii wybiera każdy gracz
  pool: readonly string[]; // potasowane identyfikatory kategorii
  picks: readonly (readonly string[])[]; // wybory kolejnych graczy
}

export function createDraft(shuffledIds: readonly string[], layout: readonly number[]): Draft {
  const pool = [...new Set(shuffledIds)];
  const needed = layout.length + EXTRA_OFFERS;
  if (pool.length < needed) {
    throw new Error(`Plansza wymaga co najmniej ${needed} kategorii`);
  }
  const quotas = Array.from(
    { length: Math.max(...layout) + 1 },
    (_, player) => layout.filter((owner) => owner === player).length,
  );
  return { layout, quotas, pool, picks: [] };
}

export const isDone = (d: Draft): boolean => d.picks.length === d.quotas.length;

/** Ile kategorii wybiera gracz, na którego teraz kolej. */
export const currentQuota = (d: Draft): number => d.quotas[d.picks.length] ?? 0;

/** Kategorie wylosowane dla gracza, który teraz wybiera. */
export const currentOffer = (d: Draft): readonly string[] =>
  isDone(d) ? [] : d.pool.slice(0, currentQuota(d) + EXTRA_OFFERS);

export function confirmPicks(d: Draft, chosen: readonly string[]): Draft {
  const offer = currentOffer(d);
  const unique = new Set(chosen);
  const valid =
    !isDone(d) &&
    unique.size === chosen.length &&
    chosen.length === currentQuota(d) &&
    chosen.every((id) => offer.includes(id));
  if (!valid) return d;

  const rejected = offer.filter((id) => !unique.has(id));
  return {
    ...d,
    pool: [...d.pool.slice(offer.length), ...rejected], // odrzucone wracają na koniec
    picks: [...d.picks, chosen],
  };
}

export function buildBoard(d: Draft): Tile[] {
  if (!isDone(d)) throw new Error('Nie wszyscy gracze wybrali kategorie');
  const used = d.quotas.map(() => 0);
  return d.layout.map((owner) => ({ owner, categoryId: d.picks[owner]![used[owner]!++]! }));
}
