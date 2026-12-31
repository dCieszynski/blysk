import type { CSSProperties } from 'react';
import type { Tile } from '../../board/draft';
import { sideOf } from '../../board/layout';

const GAP = 4; // tyle samo co gap w .grid
const RADIUS = 10;

/** Łączy kafelki jednego pola: cień zakrywa odstęp, a wspólne rogi tracą zaokrąglenie. */
export function tileStyle(tiles: readonly Tile[], index: number, color: string): CSSProperties {
  const { categoryId } = tiles[index]!;
  const side = sideOf(tiles);
  const row = Math.floor(index / side);
  const column = index % side;
  const joined = (dRow: number, dColumn: number): boolean => {
    const r = row + dRow;
    const c = column + dColumn;
    if (r < 0 || c < 0 || r >= side || c >= side) return false;
    return tiles[r * side + c]!.categoryId === categoryId;
  };
  const north = joined(-1, 0);
  const south = joined(1, 0);
  const west = joined(0, -1);
  const east = joined(0, 1);

  const shadows = [
    east && `${GAP}px 0 ${color}`,
    south && `0 ${GAP}px ${color}`,
    east && south && joined(1, 1) && `${GAP}px ${GAP}px ${color}`,
  ].filter(Boolean);
  const corner = (a: boolean, b: boolean) => (a || b ? '0' : `${RADIUS}px`);

  return {
    background: color,
    boxShadow: shadows.join(', ') || 'none',
    borderRadius: [
      corner(north, west),
      corner(north, east),
      corner(south, east),
      corner(south, west),
    ].join(' '),
  };
}
