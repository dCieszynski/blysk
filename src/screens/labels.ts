import type { Player } from '../game/engine';

export const ROLE: Record<Player, string> = { 0: 'Wyzywający', 1: 'Wyzwany' };

/** W górę, żeby zero pojawiło się dopiero po końcu czasu. */
export const toSeconds = (ms: number): number => Math.ceil(ms / 1000);
