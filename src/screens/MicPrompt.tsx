import { Spark } from '../shared/Spark';
import ui from '../shared/ui.module.css';

/** Obrazek jest tu ukryty, żeby nikt nie podejrzał go przed startem zegara. */
export function MicPrompt({ onSkip }: { onSkip: () => void }) {
  return (
    <main className={`${ui.screen} ${ui.centered}`}>
      <Spark />
      <h1>Włączam mikrofon</h1>
      <p>Jeśli przeglądarka zapyta o zgodę, zezwól. Zaraz potem zacznie się odliczanie.</p>
      <button type="button" className={ui.secondary} onClick={onSkip}>
        Graj bez mikrofonu
      </button>
    </main>
  );
}
