import type { Genre, Mood } from './track';

export interface Stats {
  totalTracks: number;
  favoriteTracks: number;
  avgBpm: number;
  totalMixes: number;
  totalPlays: number;
  byGenre: { genre: Genre; count: number; avgBpm: number }[];
  byMood: { mood: Mood; count: number }[];
  topMixes: {
    id: number;
    name: string;
    rating: number | null;
    playCount: number;
    trackATitle: string;
    trackBTitle: string;
  }[];
}
