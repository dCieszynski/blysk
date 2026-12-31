import { useState, type CSSProperties } from 'react';
import { fieldOf, type Playing } from '../../board/game';
import { sideOf } from '../../board/layout';
import { activePlayers, legalMoves, type Move } from '../../board/rules';
import type { CategoryInfo } from '../../data/categories';
import ui from '../../shared/ui.module.css';
import { PlayerBadge } from './PlayerBadge';
import { PlayerMark } from './PlayerMark';
import styles from './board.module.css';
import { colorOf, dimColorOf, playerName, tileCount } from './players';
import { tileStyle } from './tileStyle';

interface Props {
  game: Playing;
  infoOf: (categoryId: string) => CategoryInfo;
  onChallenge: (move: Move) => void;
  onExit: () => void;
}

export function BoardView({ game, infoOf, onChallenge, onExit }: Props) {
  const [from, setFrom] = useState<string | null>(null);
  const [to, setTo] = useState<string | null>(null);
  const [touched, setTouched] = useState<string | null>(null);
  const { tiles } = game;
  const side = sideOf(tiles);
  const player = game.queue[0]!;
  const moves = legalMoves(tiles, player);

  // Najpierw jasne są własne pola z ruchem, a po wyborze także ich dozwolone cele.
  const own = new Set(moves.map((move) => move.from));
  const targets = new Set(moves.filter((move) => move.from === from).map((move) => move.to));

  const tap = (id: string) => {
    setTouched(id);
    if (own.has(id)) {
      setFrom(id);
      setTo(null);
    } else if (targets.has(id)) {
      setTo(id);
    }
  };

  const describe = (id: string) =>
    `${infoOf(id).name}, gracz ${fieldOf(tiles, id)[0]!.owner + 1}, ${tileCount(fieldOf(tiles, id).length)}`;

  let hint = 'Wskaż swoje pole.';
  if (from) hint = `Atakujesz z pola ${infoOf(from).name}. Wskaż sąsiednie pole rywala.`;
  if (to) {
    hint = `Pojedynek z graczem ${fieldOf(tiles, to)[0]!.owner + 1}. Kategoria: ${infoOf(to).name}.`;
  }

  return (
    <main className={`${ui.screen} ${styles.board}`}>
      <div className={styles.turn}>
        <PlayerBadge player={player} />
        <h1 className={styles.title}>wyzywa</h1>
        <button
          type="button"
          className={`${ui.link} ${styles.exit}`}
          aria-label="Wyjdź, gra się zapisze"
          onClick={onExit}
        >
          Wyjdź
        </button>
      </div>
      <div className={styles.grid} style={{ '--side': side } as CSSProperties}>
        {tiles.map(({ owner, categoryId }, i) => {
          const info = infoOf(categoryId);
          const selected = categoryId === from || categoryId === to;
          const bright = selected || (from ? targets.has(categoryId) : own.has(categoryId));
          const color = bright ? colorOf(owner) : dimColorOf(owner);
          const first = tiles.findIndex((tile) => tile.categoryId === categoryId) === i;
          return (
            <button
              key={i}
              type="button"
              className={bright ? styles.tile : styles.dimTile}
              style={tileStyle(tiles, i, selected ? 'var(--gold)' : color)}
              aria-pressed={selected}
              aria-label={`Rząd ${Math.floor(i / side) + 1}, kolumna ${(i % side) + 1}, ${info.name}, gracz ${owner + 1}`}
              onClick={() => tap(categoryId)}
            >
              {first && (
                <>
                  <PlayerMark player={owner} className={styles.mark} />
                  <span>{info.shortName ?? info.name}</span>
                </>
              )}
            </button>
          );
        })}
      </div>
      <p className={styles.hint} aria-live="polite">
        {hint}
        {touched && touched !== from && touched !== to && <span>{describe(touched)}</span>}
      </p>
      <button
        type="button"
        className={ui.primary}
        disabled={!from || !to}
        onClick={() => from && to && onChallenge({ from, to })}
      >
        Wyzwij
      </button>
      <ul className={styles.scores}>
        {activePlayers(tiles)
          .sort((a, b) => a - b)
          .map((p) => (
            <li key={p} aria-label={`${playerName(p)}: ${tileCount(countOf(tiles, p))}`}>
              <span className={styles.scoreMark} style={{ color: colorOf(p) }}>
                <PlayerMark player={p} className={styles.mark} />
              </span>
              {p + 1}: <strong>{countOf(tiles, p)}</strong>
            </li>
          ))}
      </ul>
    </main>
  );
}

const countOf = (tiles: Playing['tiles'], player: number): number =>
  tiles.filter((tile) => tile.owner === player).length;
