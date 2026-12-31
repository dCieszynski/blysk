import { useEffect, useRef, useState } from 'react';

export type MicStatus = 'off' | 'starting' | 'listening' | 'offline' | 'blocked' | 'unsupported';

export interface Heard {
  /** Numer wypowiedzi. Ta sama wypowiedź wraca wiele razy, coraz dłuższa. */
  utterance: string;
  /** Warianty tego samego zdania, od najbardziej prawdopodobnego. */
  texts: string[];
}

// Tylko ta część Web Speech API, której używa gra.
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  abort(): void;
}

type RecognitionClass = new () => Recognition;

const getRecognition = (): RecognitionClass | undefined => {
  const scope = window as unknown as Record<string, RecognitionClass | undefined>;
  return scope['SpeechRecognition'] ?? scope['webkitSpeechRecognition'];
};

export const isSpeechSupported = (): boolean => getRecognition() !== undefined;

const FATAL = new Set([
  'not-allowed',
  'service-not-allowed',
  'audio-capture',
  'language-not-supported',
]);
const RESTART_MS = 100;
const MAX_RESTART_MS = 3_000;

export function useSpeech(enabled: boolean, onHeard: (heard: Heard) => void): MicStatus {
  const [status, setStatus] = useState<MicStatus>('starting');
  // Zawsze najnowsza funkcja, bez restartu mikrofonu przy każdym zdjęciu.
  const latestOnHeard = useRef(onHeard);
  // Rośnie także po pauzie, więc numery wypowiedzi nigdy się nie powtarzają.
  const session = useRef(0);

  useEffect(() => {
    latestOnHeard.current = onHeard;
  });

  useEffect(() => {
    const RecognitionApi = getRecognition();
    if (!enabled || !RecognitionApi) return;

    let stopped = false;
    let delay = RESTART_MS;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const recognition = new RecognitionApi();
    recognition.lang = 'pl-PL';
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 5;

    const open = () => {
      session.current++;
      try {
        recognition.start();
      } catch {
        timer = setTimeout(open, MAX_RESTART_MS);
      }
    };

    recognition.onstart = () => {
      // Bez internetu sesja też startuje, więc "offline" znika dopiero po usłyszeniu słów.
      if (!stopped) setStatus((now) => (now === 'offline' ? now : 'listening'));
    };
    recognition.onresult = ({ results }) => {
      const index = results.length - 1;
      const latest = results[index];
      if (stopped || !latest) return;
      delay = RESTART_MS;
      setStatus('listening');
      latestOnHeard.current({
        utterance: `${session.current}:${index}`,
        texts: Array.from(latest, ({ transcript }) => transcript),
      });
    };
    recognition.onerror = ({ error }) => {
      if (stopped) return;
      if (FATAL.has(error)) {
        stopped = true;
        setStatus('blocked');
      } else if (error === 'network') {
        delay = Math.min(delay * 2, MAX_RESTART_MS);
        setStatus('offline');
      }
    };
    // Przeglądarka sama kończy sesję, np. po ciszy. Otwieramy kolejną.
    recognition.onend = () => {
      if (!stopped) timer = setTimeout(open, delay);
    };

    open();
    return () => {
      stopped = true;
      clearTimeout(timer);
      recognition.abort();
      setStatus('starting');
    };
  }, [enabled]);

  if (!enabled) return 'off';
  return getRecognition() ? status : 'unsupported';
}
