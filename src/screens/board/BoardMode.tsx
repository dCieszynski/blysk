import { useEffect, useState } from 'react';
import {
  cancelMove,
  chooseMove,
  createBoardGame,
  fieldOf,
  finishDuel,
  pickCategories,
  type BoardGame,
  type BoardSettings,
} from '../../board/game';
import { sideOf } from '../../board/layout';
import { boardWinner } from '../../board/rules';
import { loadCategory, type CategoryInfo } from '../../data/categories';
import { clearBoard, saveBoard } from '../../data/savedBoard';
import type { Item } from '../../game/engine';
import { shuffle } from '../../shared/shuffle';
import { Duel } from '../Duel';
import { BoardView } from './BoardView';
import { BoardSummary } from './BoardSummary';
import { DraftView } from './DraftView';
import { DuelIntro } from './DuelIntro';
import { OutcomeView } from './OutcomeView';
import { NewBoard } from './NewBoard';
import { playerName } from './players';

interface Props {
  categories: readonly CategoryInfo[];
  /** Zapisana gra albo null, gdy zaczynamy nową. */
  initial: BoardGame | null;
  hasSaved: boolean;
  onExit: () => void;
}

/** Łączy zasady planszy z pojedynkiem. Sam pojedynek nie wie, że toczy się na planszy. */
export function BoardMode({ categories, initial, hasSaved, onExit }: Props) {
  const [game, setGame] = useState(initial);
  const [deck, setDeck] = useState<Item[] | null>(null);

  useEffect(() => {
    if (game) saveBoard({ categories, game });
  }, [categories, game]);

  const infoOf = (id: string): CategoryInfo =>
    categories.find((category) => category.id === id) ?? { id, name: id, count: 0 };
  const nameOf = (id: string) => infoOf(id).name;
  const start = (settings: BoardSettings) =>
    setGame(
      createBoardGame(
        settings,
        categories.map(({ id }) => id),
        Math.random,
      ),
    );

  if (!game) {
    return <NewBoard replacesSaved={hasSaved} onStart={start} onExit={onExit} />;
  }

  if (game.stage === 'drafting') {
    return (
      <DraftView
        key={game.draft.picks.length}
        draft={game.draft}
        nameOf={nameOf}
        onConfirm={(chosen) => setGame(pickCategories(game, chosen, Math.random))}
        onExit={onExit}
      />
    );
  }

  const { move, outcome, tiles } = game;

  if (move) {
    const challenger = game.queue[0]!;
    const challenged = fieldOf(tiles, move.to)[0]!.owner;
    if (deck) {
      return (
        <Duel
          category={nameOf(move.to)}
          deck={deck}
          flipped={false}
          seconds={game.seconds}
          names={{ 0: playerName(challenger), 1: playerName(challenged) }}
          onFinish={(winner, attempts) => {
            setDeck(null);
            setGame(finishDuel(game, winner === 0, attempts, Math.random));
          }}
          onExit={() => setDeck(null)}
        />
      );
    }
    return (
      <DuelIntro
        challenger={challenger}
        challenged={challenged}
        category={nameOf(move.to)}
        onStart={async () => setDeck(shuffle((await loadCategory(move.to)).items))}
        onCancel={() => setGame(cancelMove(game))}
      />
    );
  }

  const winner = boardWinner(tiles);
  if (winner !== null) {
    const players = new Set(game.history.flatMap((duel) => duel.players)).size;
    return (
      <BoardSummary
        winner={winner}
        history={game.history}
        infoOf={infoOf}
        onRematch={() =>
          start({ players: Math.max(2, players), size: sideOf(tiles), seconds: game.seconds })
        }
        onExit={() => {
          clearBoard();
          onExit();
        }}
      />
    );
  }

  if (outcome) {
    return (
      <OutcomeView
        outcome={outcome}
        nameOf={nameOf}
        onContinue={() => setGame({ ...game, outcome: null })}
      />
    );
  }

  return (
    <BoardView
      key={game.duels}
      game={game}
      infoOf={infoOf}
      onChallenge={(next) => setGame(chooseMove(game, next))}
      onExit={onExit}
    />
  );
}
