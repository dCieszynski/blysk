import { useState } from 'react';
import type { Item } from './game/engine';
import { Credits } from './screens/Credits';
import { Duel } from './screens/Duel';
import { Setup } from './screens/Setup';
import { shuffle } from './shared/shuffle';

interface Match {
  deck: Item[];
  round: number;
}

export function App() {
  const [match, setMatch] = useState<Match | null>(null);
  const [showCredits, setShowCredits] = useState(false);

  if (showCredits) return <Credits onBack={() => setShowCredits(false)} />;

  if (!match) {
    return (
      <Setup
        onStart={({ items }) => setMatch({ deck: shuffle(items), round: 0 })}
        onCredits={() => setShowCredits(true)}
      />
    );
  }
  // Nowy key buduje cały stan pojedynku od zera.
  return (
    <Duel
      key={match.round}
      deck={match.deck}
      flipped={match.round % 2 === 1}
      onRematch={() => setMatch({ deck: shuffle(match.deck), round: match.round + 1 })}
      onExit={() => setMatch(null)}
    />
  );
}
