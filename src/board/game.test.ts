import { expect, test } from 'vitest';
import { currentOffer, currentQuota, MIN_CATEGORIES } from './draft';
import {
  chooseMove,
  createBoardGame,
  fieldOf,
  finishDuel,
  maxDuels,
  pickCategories,
  type BoardGame,
  type Playing,
} from './game';
import { PLAYER_COUNTS, SIZES } from './layout';
import { activePlayers, boardWinner, legalMoves } from './rules';

const ids = Array.from({ length: MIN_CATEGORIES }, (_, i) => `k${i}`);

function startPlaying(players: number, size = 5): Playing {
  let game: BoardGame = createBoardGame({ players, size, seconds: 30 }, ids, Math.random);
  while (game.stage === 'drafting') {
    const { draft } = game;
    game = pickCategories(game, currentOffer(draft).slice(0, currentQuota(draft)), Math.random);
  }
  return game;
}

const attempts = [
  { player: 0, answer: 'kot', ms: 800, correct: true },
  { player: 1, answer: 'pies', ms: 2000, correct: false },
];

const pickAny = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)]!;

for (const challengerWon of [true, false]) {
  test(`zostaje kategoria wyzywającego, gdy wygrywa ${challengerWon ? 'on' : 'wyzwany'}`, () => {
    const before = startPlaying(3);
    const challenger = before.queue[0]!;
    const move = legalMoves(before.tiles, challenger)[0]!;
    const challenged = fieldOf(before.tiles, move.to)[0]!.owner;
    const after = finishDuel(chooseMove(before, move), challengerWon, attempts, Math.random);

    expect(fieldOf(after.tiles, move.to)).toHaveLength(0);
    const field = fieldOf(after.tiles, move.from);
    expect(field).toHaveLength(2);
    expect(field[0]!.owner).toBe(challengerWon ? challenger : challenged);
    expect(after.outcome?.loser).toBe(challengerWon ? challenged : challenger);
    expect(after.duels).toBe(1);
    expect(after.outcome?.lastAnswer).toBe('pies');
    expect(after.history[0]?.categoryId).toBe(move.to);
    expect(after.history[0]?.attempts.map((a) => a.player)).toEqual([challenger, challenged]);
  });
}

test('niedozwolony ruch i wynik bez pojedynku niczego nie zmieniają', () => {
  const game = startPlaying(2);
  expect(chooseMove(game, { from: 'k0', to: 'k0' })).toBe(game);
  expect(finishDuel(game, true, [], Math.random)).toBe(game);
});

test('w rundzie każdy wyzywa raz', () => {
  let game = startPlaying(4);
  const round = [];
  for (let i = 0; i < 4; i++) {
    round.push(game.queue[0]!);
    const move = legalMoves(game.tiles, game.queue[0]!)[0]!;
    game = finishDuel(chooseMove(game, move), true, [], Math.random);
  }
  expect(round.sort()).toEqual([0, 1, 2, 3]);
});

for (const size of SIZES) {
  test(`200 losowych gier ${size} × ${size} dla każdej liczby graczy zawsze się kończy`, () => {
    for (const players of PLAYER_COUNTS) {
      for (let n = 0; n < 200; n++) {
        let game = startPlaying(players, size);
        while (boardWinner(game.tiles) === null) {
          // Nikt nie zostaje bez ruchu.
          for (const player of activePlayers(game.tiles)) {
            expect(legalMoves(game.tiles, player).length > 0).toBe(true);
          }
          const move = pickAny(legalMoves(game.tiles, game.queue[0]!));
          game = finishDuel(chooseMove(game, move), Math.random() < 0.5, [], Math.random);
          expect(fieldOf(game.tiles, move.to)).toHaveLength(0);
        }
        expect(game.duels <= maxDuels(size)).toBe(true);
        expect(game.seconds).toBe(30);
      }
    }
  });
}
