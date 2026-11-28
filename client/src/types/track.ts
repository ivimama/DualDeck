// Типове за песните – отговарят 1:1 на JSON-а, който връща бекендът.

export type Genre = 'pop' | 'edm' | 'funk' | 'rock' | 'hiphop' | 'latin' | 'other';
export type Mood = 'energetic' | 'happy' | 'chill' | 'dark' | 'romantic' | 'epic';
export type SortOrder = 'asc' | 'desc';
export type TrackSort = 'title' | 'artist' | 'bpm' | 'energy' | 'createdAt';

export interface Track {
  id: number;
  title: string;
  artist: string;
  youtubeId: string;
  genre: Genre;
  mood: Mood;
  bpm: number;
  camelotKey: string;
  energy: number;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Това, което пращаме при POST/PUT /api/tracks */
export interface TrackInput {
  title: string;
  artist: string;
  youtube: string; // линк или ID – бекендът сам извлича ID-то
  genre: Genre;
  mood: Mood;
  bpm: number;
  camelotKey: string;
  energy: number;
  isFavorite: boolean;
}

/** Филтри за GET /api/tracks (query параметри) */
export interface TrackFilters {
  q: string;
  genre: Genre | '';
  mood: Mood | '';
  favorite: boolean;
  sort: TrackSort;
  order: SortOrder;
}
