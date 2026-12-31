import styles from './Flash.module.css';

export type FlashKind = 'good' | 'bad';

/** Jedno mrugnięcie w rogach ekranu: zielone po dobrej odpowiedzi, czerwone po pasie. */
export function Flash({ kind, onEnd }: { kind: FlashKind; onEnd: () => void }) {
  return (
    <div
      className={`${styles.flash} ${styles[kind]}`}
      data-flash={kind}
      aria-hidden="true"
      onAnimationEnd={onEnd}
    />
  );
}
