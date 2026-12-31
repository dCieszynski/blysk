import { shuffle, type Random } from '../shared/shuffle';

export const SIZES = [4, 5] as const; // długość boku planszy
export const MAX_TILES = 25;
export const PLAYER_COUNTS = [2, 3, 4, 5] as const;

/** Plansza jest kwadratem, więc jej bok wynika z liczby kafelków. */
export const sideOf = (tiles: readonly unknown[]): number => Math.sqrt(tiles.length);

/** Podział kafelków, np. 25 dla 3 graczy: [9, 8, 8]. */
export const quotas = (players: number, tiles: number): number[] =>
  Array.from(
    { length: players },
    (_, i) => Math.floor(tiles / players) + (i < tiles % players ? 1 : 0),
  );

/** Zwraca numery graczy, wierszami. Sąsiedzi z boku i z góry są zawsze różni. */
export function createLayout(players: number, size: number, random: Random): number[] {
  const tiles = size * size;
  // Dodatkowy kafelek trafia do losowego gracza.
  const left = shuffle(quotas(players, tiles), random);
  const owners: number[] = [];

  const place = (tile: number): boolean => {
    if (tile === tiles) return true;
    const west = tile % size > 0 ? owners[tile - 1] : undefined;
    const north = owners[tile - size];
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
