import { shuffle, type Random } from '../shared/shuffle';
import type { Tile } from './draft';
import { sideOf } from './layout';

/** Kategorie wyzywającego i wyzwanego. Kategoria jest niepowtarzalna, więc wskazuje całe pole. */
export interface Move {
  from: string;
  to: string;
}

export const activePlayers = (tiles: readonly Tile[]): number[] => [
  ...new Set(tiles.map((t) => t.owner)),
];

/** Zwycięzca całej gry albo null, gdy gra trwa. */
export function boardWinner(tiles: readonly Tile[]): number | null {
  const players = activePlayers(tiles);
  return players.length === 1 ? players[0]! : null;
}

/** Pary stykających się bokami pól: własne i rywala. */
export function legalMoves(tiles: readonly Tile[], player: number): Move[] {
  const side = sideOf(tiles);
  const moves = new Map<string, Move>();
  const add = (a: Tile, b: Tile) => {
    if (a.owner !== player || b.owner === player) return;
    moves.set(`${a.categoryId}|${b.categoryId}`, { from: a.categoryId, to: b.categoryId });
  };
  tiles.forEach((tile, i) => {
    const east = i % side < side - 1 ? tiles[i + 1] : undefined;
    const south = tiles[i + side];
    for (const next of [east, south]) {
      if (!next) continue;
      add(tile, next);
      add(next, tile);
    }
  });
  return [...moves.values()];
}

/** Oba pola trafiają do zwycięzcy, a zostaje na nich kategoria wyzywającego. */
export const resolveDuel = (tiles: readonly Tile[], move: Move, winner: number): Tile[] =>
  tiles.map((tile) =>
    tile.categoryId === move.from || tile.categoryId === move.to
      ? { owner: winner, categoryId: move.from }
      : tile,
  );

/** Kolejka wyzywających. Pusta oznacza nową rundę w nowej, losowej kolejności. */
export function nextQueue(
  queue: readonly number[],
  tiles: readonly Tile[],
  random: Random,
): number[] {
  const players = activePlayers(tiles);
  const waiting = queue.slice(1).filter((p) => players.includes(p));
  return waiting.length > 0 ? waiting : shuffle(players, random);
}
