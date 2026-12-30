import { useEffect, type Dispatch } from 'react';
import type { GameEvent } from '../game/engine';

/** Mierzy rzeczywisty czas między tyknięciami, bo setInterval bywa opóźniony. */
export function useGameClock(running: boolean, dispatch: Dispatch<GameEvent>): void {
  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      dispatch({ type: 'TICK', elapsedMs: now - last });
      last = now;
    }, 100);
    return () => clearInterval(id);
  }, [running, dispatch]);
}
