import { useEffect, useState } from 'react';
import ui from '../shared/ui.module.css';
import { vibrate } from '../shared/vibrate';
import styles from './Countdown.module.css';

const SECONDS = 3;

interface Props {
  category: string;
  /** Kto odpowiada zaraz po odliczaniu. */
  player: string;
  /** Musi być stałą funkcją: zmiana zaczyna odliczanie od nowa. */
  onDone: () => void;
}

/** Odliczanie przed startem zegara. Obrazek jest jeszcze ukryty. */
export function Countdown({ category, player, onDone }: Props) {
  const [left, setLeft] = useState(SECONDS);

  useEffect(() => {
    let seconds = SECONDS;
    vibrate(30);
    const id = setInterval(() => {
      seconds--;
      if (seconds > 0) {
        setLeft(seconds);
        vibrate(30);
      } else {
        clearInterval(id);
        onDone();
      }
    }, 1000);
    return () => clearInterval(id);
  }, [onDone]);

  return (
    <main className={`${ui.screen} ${ui.centered}`}>
      <h1>{player}</h1>
      <p>Przygotuj się, zaraz twoja kolej.</p>
      <p>Kategoria: {category}</p>
      {/* Nowy key powtarza animację przy każdej cyfrze. */}
      <strong key={left} className={styles.number} role="status">
        {left}
      </strong>
    </main>
  );
}
