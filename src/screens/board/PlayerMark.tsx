/** Znaki odróżniają graczy bez polegania na kolorze. */
const SHAPES = [
  'M10 2a8 8 0 1 0 0 16a8 8 0 1 0 0-16Z', // koło
  'M10 2L19 18H1Z', // trójkąt
  'M3 3H17V17H3Z', // kwadrat
  'M10 1L19 10L10 19L1 10Z', // romb
  'M7 2H13V7H18V13H13V18H7V13H2V7H7Z', // krzyżyk
];

export function PlayerMark({ player, className }: { player: number; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" aria-hidden="true" fill="currentColor">
      <path d={SHAPES[player % SHAPES.length]} />
    </svg>
  );
}
