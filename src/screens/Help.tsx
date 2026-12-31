import { useState } from 'react';
import ui from '../shared/ui.module.css';
import styles from './Help.module.css';

/** Zasady są też w README.md. Po zmianie zasad popraw oba miejsca. */
const TOPICS = [
  {
    name: 'Pojedynek',
    steps: [
      'Zaczyna wyzywający. Nazwij na głos to, co widzisz na zdjęciu.',
      'Po dobrej odpowiedzi twój zegar staje i rusza zegar rywala.',
      'Nie wiesz? Powiedz „dalej”. Zobaczysz odpowiedź, a po 3 sekundach nowe zdjęcie. Zegar cały czas biegnie.',
      'Przegrywa ten, komu pierwszemu skończy się czas.',
    ],
  },
  {
    name: 'Plansza',
    steps: [
      'Każdy po kolei wybiera kategorie na swoje kafelki.',
      'W swojej turze wyzwij sąsiada, którego pole styka się bokiem z twoim. Gracie w jego kategorię.',
      'Zwycięzca bierze oba pola. Zostaje na nich kategoria wyzywającego, a kategoria wyzwanego odpada z gry.',
      'Kto straci wszystkie kafelki, odpada. Wygrywa ten, kto zajmie całą planszę.',
    ],
  },
  {
    name: 'Mikrofon',
    steps: [
      'Graj w Chrome, z internetem, i zezwól na mikrofon.',
      'Możesz mówić całym zdaniem i podać kilka odpowiedzi.',
      'Gra nie rozpoznała dobrej odpowiedzi? Dotknijcie „Zalicz”. O tym, co uznać, decydujecie razem.',
      'Gra nie rozróżnia głosów, więc nie podpowiadajcie rywalowi.',
    ],
  },
] as const;

export function Help({ onBack }: { onBack: () => void }) {
  const [topic, setTopic] = useState<(typeof TOPICS)[number]>(TOPICS[0]);

  return (
    <main className={`${ui.screen} ${styles.help}`}>
      <h1>Jak grać</h1>
      <div className={styles.topics}>
        {TOPICS.map((option) => (
          <button
            key={option.name}
            type="button"
            aria-pressed={option === topic}
            onClick={() => setTopic(option)}
          >
            {option.name}
          </button>
        ))}
      </div>
      <ol className={styles.steps}>
        {topic.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <button type="button" className={ui.primary} onClick={onBack}>
        Wróć
      </button>
    </main>
  );
}
