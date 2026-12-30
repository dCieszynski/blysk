import ui from '../shared/ui.module.css';

export function Paused({ onResume, onExit }: { onResume: () => void; onExit: () => void }) {
  return (
    <main className={`${ui.screen} ${ui.centered}`}>
      <h1>Pauza</h1>
      <p>Oba zegary stoją.</p>
      <button type="button" className={ui.primary} onClick={onResume}>
        Wznów
      </button>
      <button type="button" className={ui.secondary} onClick={onExit}>
        Zakończ pojedynek
      </button>
    </main>
  );
}
