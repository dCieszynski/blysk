import { shuffle, type Random } from '../shared/shuffle';
import { buildBoard, confirmPicks, createDraft, isDone, type Draft, type Tile } from './draft';
import { createLayout } from './layout';
import { legalMoves, nextQueue, resolveDuel, type Move } from './rules';
import type { Attempt, DuelRecord } from './stats';

/** Skutek ostatniego pojedynku, pokazywany graczom przed powrotem na planszę. */
export interface Outcome {
  winner: number;
  loser: number;
  gained: number; // liczba przejętych kafelków
  kept: string; // kategoria, która zostaje
  removed: string; // kategoria, która znika z gry
  eliminated: boolean;
  lastAnswer: string;
}

export interface BoardSettings {
  players: number;
  size: number;
  seconds: number; // czas każdego gracza w jednym pojedynku
}

/** Do wyboru przed grą. */
export const DUEL_SECONDS = [30, 45] as const;

/** Każdy pojedynek łączy dwa pola, więc pojedynków jest najwyżej o jeden mniej niż kafelków. */
export const maxDuels = (size: number): number => size * size - 1;

export interface Drafting {
  stage: 'drafting';
  seconds: number;
  draft: Draft;
}

export interface Playing {
  stage: 'playing';
  seconds: number;
  tiles: readonly Tile[];
  queue: readonly number[]; // pierwszy gracz teraz wyzywa
  move: Move | null; // wybrany, ale nierozegrany pojedynek
  outcome: Outcome | null;
  duels: number;
  history: readonly DuelRecord[]; // do podsumowania na koniec
}

export type BoardGame = Drafting | Playing;

export const createBoardGame = (
  { players, size, seconds }: BoardSettings,
  categoryIds: readonly string[],
  random: Random,
): Drafting => ({
  stage: 'drafting',
  seconds,
  draft: createDraft(shuffle(categoryIds, random), createLayout(players, size, random)),
});

export function pickCategories(
  game: Drafting,
  chosen: readonly string[],
  random: Random,
): BoardGame {
  const draft = confirmPicks(game.draft, chosen);
  if (!isDone(draft)) return { ...game, draft };
  const tiles = buildBoard(draft);
  return {
    stage: 'playing',
    seconds: game.seconds,
    tiles,
    queue: shuffle([...draft.quotas.keys()], random),
    move: null,
    outcome: null,
    duels: 0,
    history: [],
  };
}

export function chooseMove(game: Playing, move: Move): Playing {
  const legal = legalMoves(game.tiles, game.queue[0]!).some(
    ({ from, to }) => from === move.from && to === move.to,
  );
  return legal ? { ...game, move, outcome: null } : game;
}

export const cancelMove = (game: Playing): Playing => ({ ...game, move: null });

export const fieldOf = (tiles: readonly Tile[], categoryId: string): Tile[] =>
  tiles.filter((tile) => tile.categoryId === categoryId);

/** W próbach gracz 0 to wyzywający, a 1 to wyzwany. */
export function finishDuel(
  game: Playing,
  challengerWon: boolean,
  attempts: readonly Attempt[],
  random: Random,
): Playing {
  const { move } = game;
  if (!move) return game;
  const challenger = game.queue[0]!;
  const challenged = fieldOf(game.tiles, move.to)[0]!.owner;
  const winner = challengerWon ? challenger : challenged;
  const loser = challengerWon ? challenged : challenger;
  const tiles = resolveDuel(game.tiles, move, winner);
  return {
    stage: 'playing',
    seconds: game.seconds,
    tiles,
    queue: nextQueue(game.queue, tiles, random),
    move: null,
    outcome: {
      winner,
      loser,
      gained: fieldOf(game.tiles, challengerWon ? move.to : move.from).length,
      kept: move.from,
      removed: move.to,
      eliminated: tiles.every((tile) => tile.owner !== loser),
      lastAnswer: attempts.at(-1)?.answer ?? '',
    },
    duels: game.duels + 1,
    history: [
      ...game.history,
      {
        categoryId: move.to,
        players: [challenger, challenged],
        attempts: attempts.map((attempt) => ({
          ...attempt,
          player: attempt.player === 0 ? challenger : challenged,
        })),
      },
    ],
  };
}
