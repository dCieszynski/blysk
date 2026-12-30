import styles from './App.module.css';

const hasSpeech = () => 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;

export function App() {
  return (
    <main className={styles.start}>
      <svg className={styles.spark} viewBox="0 0 40 40" aria-hidden="true">
        <path d="M20 0L24.8 15.2L40 20L24.8 24.8L20 40L15.2 24.8L0 20L15.2 15.2Z" />
      </svg>
      <h1>Błysk</h1>
      <p>Szkielet działa. Pojedynek dojdzie w kolejnych krokach.</p>
      {/* Tymczasowa kontrola telefonu, zniknie razem z ekranem wyboru kategorii. */}
      <dl className={styles.checks}>
        <dt>Bezpieczne połączenie</dt>
        <dd>{window.isSecureContext ? 'tak' : 'nie'}</dd>
        <dt>Rozpoznawanie mowy</dt>
        <dd>{hasSpeech() ? 'dostępne' : 'niedostępne'}</dd>
      </dl>
    </main>
  );
}
