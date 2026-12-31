import type { Player } from '../game/engine';
import type { MicStatus } from '../hooks/useSpeech';

export const ROLE: Record<Player, string> = { 0: 'Wyzywający', 1: 'Wyzwany' };

/** W górę, żeby zero pojawiło się dopiero po końcu czasu. */
export const toSeconds = (ms: number): number => Math.ceil(ms / 1000);

export const MIC_MESSAGE: Record<MicStatus, string> = {
  off: 'Mikrofon wyłączony. Używaj przycisku Zalicz.',
  starting: 'Włączam mikrofon',
  listening: 'Słucham. Nie wiesz? Powiedz „dalej”.',
  offline: 'Brak połączenia z rozpoznawaniem mowy. Używaj przycisku Zalicz.',
  blocked: 'Mikrofon zablokowany. Używaj przycisku Zalicz.',
  unsupported: 'Ta przeglądarka nie rozpoznaje mowy. Używaj przycisku Zalicz.',
};
