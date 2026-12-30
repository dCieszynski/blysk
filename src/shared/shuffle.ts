export type Random = () => number; // Math.random w grze, stały ciąg w testach

/** Tasowanie Fishera-Yatesa: każda kolejność jest równie prawdopodobna. */
export function shuffle<T>(list: readonly T[], random: Random = Math.random): T[] {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}
