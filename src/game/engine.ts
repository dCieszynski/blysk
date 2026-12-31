export type Player = 0 | 1; // 0 = wyzywający, 1 = wyzwany
export type Phase = 'waitingForMic' | 'answering' | 'penalty' | 'paused' | 'finished';

/** Autor i licencja zdjęcia, pokazywane na ekranie autorów. */
export interface Credit {
  author: string;
  license: string;
  licenseUrl: string;
  source: string;
}

export interface Item {
  answer: string;
  synonyms: string[];
  image: string;
  credit?: Credit;
}

/** Jedna próba nazwania zdjęcia. Nieudana oznacza pas albo koniec czasu. */
export interface Attempt {
  player: Player;
  answer: string;
  ms: number; // czas od pokazania zdjęcia
  correct: boolean;
}

export interface GameState {
  deck: readonly Item[]; // potasowana przed startem
  index: number;
  active: Player;
  remainingMs: readonly [number, number];
  phase: Phase;
  penaltyMs: number;
  itemMs: number; // jak długo gracz widzi bieżące zdjęcie
  attempts: readonly Attempt[];
}

export type GameEvent =
  | { type: 'START' }
  | { type: 'TICK'; elapsedMs: number }
  | { type: 'ACCEPT'; index: number }
  | { type: 'PASS' }
  | { type: 'PAUSE' }
  | { type: 'RESUME' };

export const PLAYER_TIME_MS = 45_000;
export const PENALTY_MS = 3_000;

export const createGame = (deck: readonly Item[], timeMs = PLAYER_TIME_MS): GameState => ({
  deck,
  index: 0,
  active: 0,
  remainingMs: [timeMs, timeMs],
  phase: 'waitingForMic',
  penaltyMs: 0,
  itemMs: 0,
  attempts: [],
});

export const currentItem = (s: GameState): Item => s.deck[s.index % s.deck.length]!;
export const other = (p: Player): Player => (p === 0 ? 1 : 0);

const withAttempt = (s: GameState, correct: boolean): readonly Attempt[] => [
  ...s.attempts,
  { player: s.active, answer: currentItem(s).answer, ms: s.itemMs, correct },
];

export function reduce(s: GameState, e: GameEvent): GameState {
  switch (e.type) {
    case 'START':
      if (s.phase !== 'waitingForMic') return s;
      return { ...s, phase: s.penaltyMs > 0 ? 'penalty' : 'answering' };

    case 'PAUSE':
      return s.phase === 'finished' ? s : { ...s, phase: 'paused' };

    case 'RESUME':
      return s.phase === 'paused' ? { ...s, phase: 'waitingForMic' } : s;

    case 'ACCEPT':
      // index chroni przed spóźnionym wynikiem dla poprzedniego zdjęcia
      if (s.phase !== 'answering' || e.index !== s.index) return s;
      return {
        ...s,
        index: s.index + 1,
        active: other(s.active),
        itemMs: 0,
        attempts: withAttempt(s, true),
      };

    case 'PASS':
      if (s.phase !== 'answering') return s;
      return {
        ...s,
        phase: 'penalty',
        penaltyMs: PENALTY_MS,
        attempts: withAttempt(s, false),
      };

    case 'TICK': {
      if (s.phase !== 'answering' && s.phase !== 'penalty') return s;
      const left = Math.max(0, s.remainingMs[s.active] - e.elapsedMs);
      const remainingMs: [number, number] =
        s.active === 0 ? [left, s.remainingMs[1]] : [s.remainingMs[0], left];
      if (left === 0) {
        // Pas jest już zapisany, a zdjęcie bez odpowiedzi jeszcze nie.
        const attempts = s.phase === 'answering' ? withAttempt(s, false) : s.attempts;
        return { ...s, remainingMs, phase: 'finished', attempts };
      }
      if (s.phase === 'answering') {
        return { ...s, remainingMs, itemMs: s.itemMs + e.elapsedMs };
      }

      const penaltyMs = Math.max(0, s.penaltyMs - e.elapsedMs);
      return penaltyMs > 0
        ? { ...s, remainingMs, penaltyMs }
        : { ...s, remainingMs, penaltyMs, phase: 'answering', index: s.index + 1, itemMs: 0 };
    }
  }
}
