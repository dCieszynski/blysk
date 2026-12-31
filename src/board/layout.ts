import { shuffle, type Random } from '../shared/shuffle';

export const SIZE = 5;
export const TILES = SIZE * SIZE;
export const PLAYER_COUNTS = [2, 3, 4, 5] as const;

/** Podział kafelków, np. dla 3 graczy: [9, 8, 8]. */
export const quotas = (players: number): number[] =>
  Array.from(
    { length: players },
    (_, i) => Math.floor(TILES / players) + (i < TILES % players ? 1 : 0),
  );

/** Zwraca 25 numerów graczy, wierszami. Sąsiedzi z boku i z góry są zawsze różni. */
export function createLayout(players: number, random: Random): number[] {
  // Dodatkowy kafelek trafia do losowego gracza.
  const left = shuffle(quotas(players), random);
  const owners: number[] = [];

  const place = (tile: number): boolean => {
    if (tile === TILES) return true;
    const west = tile % SIZE > 0 ? owners[tile - 1] : undefined;
    const north = owners[tile - SIZE];
    // Najpierw gracze z największą liczbą wolnych kafelków, remisy losowo.
    const options = shuffle([...left.keys()], random)
      .filter((p) => left[p]! > 0 && p !== west && p !== north)
      .sort((a, b) => left[b]! - left[a]!);

    for (const player of options) {
      owners[tile] = player;
      left[player]!--;
      if (place(tile + 1)) return true;
      left[player]!++;
      owners.length = tile;
    }
    return false;
  };

  if (!place(0)) throw new Error(`Brak układu dla ${players} graczy`);
  return owners;
}
