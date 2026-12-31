import { expect, test } from 'vitest';
import {
  createGame,
  currentItem,
  reduce,
  type GameEvent,
  type GameState,
  type Item,
} from './engine';

const deck: Item[] = ['pies', 'żółw', 'krowa'].map((answer) => ({
  answer,
  synonyms: [],
  image: '',
}));

const play = (game: GameState, ...events: GameEvent[]) => events.reduce(reduce, game);
const started = () => play(createGame(deck), { type: 'START' });

test('zegar stoi, dopóki gra czeka na mikrofon', () => {
  const game = createGame(deck);
  expect(play(game, { type: 'TICK', elapsedMs: 5_000 })).toBe(game);
});

test('dobra odpowiedź oddaje turę rywalowi i pokazuje nowe zdjęcie', () => {
  const game = play(started(), { type: 'TICK', elapsedMs: 5_000 }, { type: 'ACCEPT', index: 0 });
  expect(game.active).toBe(1);
  expect(game.remainingMs).toEqual([40_000, 45_000]);
  expect(currentItem(game).answer).toBe('żółw');
});

test('biegnie tylko zegar aktywnego gracza', () => {
  const game = play(started(), { type: 'ACCEPT', index: 0 }, { type: 'TICK', elapsedMs: 2_000 });
  expect(game.remainingMs).toEqual([45_000, 43_000]);
});

test('spóźniony wynik mikrofonu nie zalicza kolejnego zdjęcia', () => {
  const game = play(started(), { type: 'ACCEPT', index: 0 });
  expect(play(game, { type: 'ACCEPT', index: 0 })).toBe(game);
});

test('pas kosztuje 3 sekundy i nie zmienia gracza', () => {
  const game = play(started(), { type: 'PASS' }, { type: 'TICK', elapsedMs: 3_000 });
  expect(game.phase).toBe('answering');
  expect(game.active).toBe(0);
  expect(game.remainingMs[0]).toBe(42_000);
  expect(currentItem(game).answer).toBe('żółw');
});

test('podczas kary nie można odpowiadać', () => {
  const game = play(started(), { type: 'PASS' });
  expect(play(game, { type: 'ACCEPT', index: 0 })).toBe(game);
});

test('pauza zatrzymuje zegar, a kara trwa dalej po wznowieniu', () => {
  const paused = play(
    started(),
    { type: 'PASS' },
    { type: 'TICK', elapsedMs: 1_000 },
    { type: 'PAUSE' },
  );
  expect(play(paused, { type: 'TICK', elapsedMs: 9_000 })).toBe(paused);

  const resumed = play(paused, { type: 'RESUME' }, { type: 'START' });
  expect(resumed.phase).toBe('penalty');
  expect(resumed.penaltyMs).toBe(2_000);
});

test('koniec czasu kończy grę i nic już jej nie zmienia', () => {
  const game = play(started(), { type: 'TICK', elapsedMs: 50_000 });
  expect(game.phase).toBe('finished');
  expect(game.remainingMs).toEqual([0, 45_000]);
  expect(play(game, { type: 'PAUSE' }, { type: 'ACCEPT', index: 0 })).toBe(game);
});

test('po ostatnim zdjęciu talia zaczyna się od początku', () => {
  const game = play(
    started(),
    { type: 'ACCEPT', index: 0 },
    { type: 'ACCEPT', index: 1 },
    { type: 'ACCEPT', index: 2 },
  );
  expect(currentItem(game).answer).toBe('pies');
});

test('zapisuje próby: czas liczy się od pokazania zdjęcia', () => {
  const game = play(
    started(),
    { type: 'TICK', elapsedMs: 700 },
    { type: 'ACCEPT', index: 0 },
    { type: 'TICK', elapsedMs: 1_500 },
    { type: 'PASS' },
    { type: 'TICK', elapsedMs: 3_000 },
    { type: 'TICK', elapsedMs: 60_000 },
  );
  expect(game.phase).toBe('finished');
  expect(game.attempts).toEqual([
    { player: 0, answer: 'pies', ms: 700, correct: true },
    { player: 1, answer: 'żółw', ms: 1_500, correct: false },
    { player: 1, answer: 'krowa', ms: 0, correct: false },
  ]);
});
