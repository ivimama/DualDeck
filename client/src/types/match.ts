import type { Track } from './track';

/** Тип връзка между два ключа на колелото на Camelot */
export type KeyRelation = 'same' | 'adjacent' | 'relative' | 'energy-boost' | 'diagonal' | 'clash';

export interface Compatibility {
  total: number; // 0–100
  relation: KeyRelation;
  breakdown: {
    key: number;
    bpm: number;
    energy: number;
    bpmDiffPct: number;
  };
}

/** Елемент от GET /api/tracks/:id/matches */
export interface TrackMatch {
  track: Track;
  compatibility: Compatibility;
}

/** Отговор на GET /api/match/random и /api/match/compare */
export interface PairMatch {
  trackA: Track;
  trackB: Track;
  compatibility: Compatibility;
  candidates?: number;
}
