/** Jedna próba nazwania zdjęcia. Nieudana oznacza pas albo koniec czasu. */
export interface Attempt {
  player: number;
  answer: string;
  ms: number; // czas od pokazania zdjęcia
  correct: boolean;
}

/** Rozegrany pojedynek, z numerami graczy planszy. */
export interface DuelRecord {
  categoryId: string;
  players: readonly [number, number]; // wyzywający i wyzwany
  attempts: readonly Attempt[];
}

export interface PlayerStats {
  player: number;
  correct: number;
  streak: number; // najdłuższa seria bez pasa, także przez kilka pojedynków
  fastest: Attempt | null;
  bestCategory: string | null; // tam, gdzie gracz odgadł najwięcej
}

/** Podsumowanie wszystkich graczy, także tych, którzy odpadli. */
export function boardStats(history: readonly DuelRecord[]): PlayerStats[] {
  const players = [...new Set(history.flatMap((duel) => duel.players))].sort((a, b) => a - b);
  return players.map((player) => statsOf(player, history));
}

function statsOf(player: number, history: readonly DuelRecord[]): PlayerStats {
  const stats: PlayerStats = {
    player,
    correct: 0,
    streak: 0,
    fastest: null,
    bestCategory: null,
  };
  let streak = 0;
  let best = 0;
  for (const { categoryId, attempts } of history) {
    let inCategory = 0;
    for (const attempt of attempts) {
      if (attempt.player !== player) continue;
      if (!attempt.correct) {
        streak = 0;
        continue;
      }
      streak++;
      inCategory++;
      stats.streak = Math.max(stats.streak, streak);
      if (!stats.fastest || attempt.ms < stats.fastest.ms) stats.fastest = attempt;
    }
    stats.correct += inCategory;
    if (inCategory > best) {
      best = inCategory;
      stats.bestCategory = categoryId;
    }
  }
  return stats;
}
