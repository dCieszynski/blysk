import { useState } from 'react';
import type { BoardGame } from './board/game';
import type { CategoryInfo } from './data/categories';
import { loadBoard } from './data/savedBoard';
import type { Item } from './game/engine';
import { BoardMode } from './screens/board/BoardMode';
import { Credits } from './screens/Credits';
import { Duel } from './screens/Duel';
import { Setup } from './screens/Setup';
import { shuffle } from './shared/shuffle';

type Screen =
  | { name: 'setup' }
  | { name: 'credits' }
  | { name: 'duel'; deck: Item[]; round: number }
  | { name: 'board'; categories: readonly CategoryInfo[]; game: BoardGame | null };

export function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'setup' });
  const goToSetup = () => setScreen({ name: 'setup' });

  switch (screen.name) {
    case 'setup': {
      const saved = loadBoard();
      return (
        <Setup
          onStart={({ items }) => setScreen({ name: 'duel', deck: shuffle(items), round: 0 })}
          onBoard={(categories) => setScreen({ name: 'board', categories, game: null })}
          onResumeBoard={saved ? () => setScreen({ name: 'board', ...saved }) : undefined}
          onCredits={() => setScreen({ name: 'credits' })}
        />
      );
    }
    case 'credits':
      return <Credits onBack={goToSetup} />;
    case 'board':
      return (
        <BoardMode
          categories={screen.categories}
          initial={screen.game}
          hasSaved={loadBoard() !== null}
          onExit={goToSetup}
        />
      );
    case 'duel': {
      const { deck, round } = screen;
      // Nowy key buduje cały stan pojedynku od zera.
      return (
        <Duel
          key={round}
          deck={deck}
          flipped={round % 2 === 1}
          onRematch={() => setScreen({ name: 'duel', deck: shuffle(deck), round: round + 1 })}
          onExit={goToSetup}
        />
      );
    }
  }
}
