import type { MixTrack } from './mix';

/** Състоянието на един дек в миксера */
export interface DeckState {
  /** Песен от библиотеката (ако е заредена оттам) – нужна е за запазване на микс */
  track: MixTrack | null;
  /** YouTube ID на видеото, което свири */
  videoId: string | null;
  /** Секунда, от която започва при „Синхронен старт“ */
  start: number;
  /** Собствена сила на звука 0–100 (преди кросфейдъра) */
  volume: number;
}

export const EMPTY_DECK: DeckState = { track: null, videoId: null, start: 0, volume: 100 };

export type DeckSide = 'a' | 'b';
