import type { Compatibility } from './match';
import type { SortOrder, Track } from './track';

/** Песента, вградена в микса (бекендът връща само нужните полета) */
export type MixTrack = Pick<
  Track,
  'id' | 'title' | 'artist' | 'youtubeId' | 'genre' | 'mood' | 'bpm' | 'camelotKey' | 'energy'
>;

export interface Mix {
  id: number;
  name: string;
  description: string | null;
  trackAId: number;
  trackBId: number;
  crossfader: number;
  volumeA: number;
  volumeB: number;
  startA: number;
  startB: number;
  rating: number | null;
  playCount: number;
  createdAt: string;
  updatedAt: string;
  trackA: MixTrack;
  trackB: MixTrack;
  compatibility: Compatibility;
}

/** Това, което пращаме при POST/PUT /api/mixes */
export interface MixInput {
  name: string;
  description: string;
  trackAId: number;
  trackBId: number;
  crossfader: number;
  volumeA: number;
  volumeB: number;
  startA: number;
  startB: number;
  rating: number | null;
}

export type MixSort = 'createdAt' | 'name' | 'rating' | 'playCount' | 'compatibility';

export interface MixFilters {
  q: string;
  minRating: number | '';
  sort: MixSort;
  order: SortOrder;
}
