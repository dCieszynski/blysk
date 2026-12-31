import { currentItem, other, type GameState } from '../game/engine';
import { Spark } from '../shared/Spark';
import ui from '../shared/ui.module.css';
import { ROLE, toSeconds } from './labels';

interface Props {
  game: GameState;
  onRematch?: () => void;
  onExit: () => void;
}

export function Result({ game, onRematch, onExit }: Props) {
  const winner = other(game.active);
  return (
    <main className={`${ui.screen} ${ui.centered}`}>
      <Spark />
      <h1>Wygrywa {ROLE[winner].toLowerCase()}</h1>
      <p>
        Zostało {toSeconds(game.remainingMs[winner])} s. Ostatni obrazek: {currentItem(game).answer}
        .
      </p>
      {onRematch && (
        <>
          <button type="button" className={ui.primary} onClick={onRematch}>
            Rewanż
          </button>
          <p>Zamiana ról: zaczyna dotychczasowy wyzwany.</p>
        </>
      )}
      <button type="button" className={ui.secondary} onClick={onExit}>
        Zmień kategorię
      </button>
    </main>
  );
}
