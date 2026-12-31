/** Złoto jest zarezerwowane dla wybranego pola i bieżącej tury, więc żaden gracz go nie dostaje. */
export const PLAYER_COLORS = ['#6fc3f7', '#ff8a70', '#5fd3a0', '#c3a0f5', '#efe8d8'] as const;

export const colorOf = (player: number): string => PLAYER_COLORS[player % PLAYER_COLORS.length]!;
/** Przygaszony kolor pól, których teraz nie można wybrać. */
export const dimColorOf = (player: number): string =>
  `color-mix(in srgb, ${colorOf(player)} 38%, var(--bg))`;

export const playerName = (player: number): string => `Gracz ${player + 1}`;

export function tileCount(n: number): string {
  if (n === 1) return '1 kafelek';
  const few = n % 10 >= 2 && n % 10 <= 4 && (n < 12 || n > 14);
  return `${n} ${few ? 'kafelki' : 'kafelków'}`;
}
