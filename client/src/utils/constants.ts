// Етикети на български и цветове за стойностите, които идват от бекенда.
import type { MixSort } from '../types/mix';
import type { Genre, Mood, TrackSort } from '../types/track';

export const GENRES: { value: Genre; label: string; color: string }[] = [
  { value: 'pop', label: 'Поп', color: '#f472b6' },
  { value: 'edm', label: 'EDM', color: '#a78bfa' },
  { value: 'funk', label: 'Фънк', color: '#fbbf24' },
  { value: 'rock', label: 'Рок', color: '#f87171' },
  { value: 'hiphop', label: 'Хип-хоп', color: '#34d399' },
  { value: 'latin', label: 'Латино', color: '#fb923c' },
  { value: 'other', label: 'Друго', color: '#94a3b8' },
];

export const MOODS: { value: Mood; label: string; emoji: string }[] = [
  { value: 'energetic', label: 'Енергично', emoji: '⚡' },
  { value: 'happy', label: 'Весело', emoji: '☀️' },
  { value: 'chill', label: 'Спокойно', emoji: '🌊' },
  { value: 'dark', label: 'Мрачно', emoji: '🌑' },
  { value: 'romantic', label: 'Романтично', emoji: '💗' },
  { value: 'epic', label: 'Епично', emoji: '🏔️' },
];

export const genreLabel = (g: Genre) => GENRES.find((x) => x.value === g)?.label ?? g;
export const genreColor = (g: Genre) => GENRES.find((x) => x.value === g)?.color ?? '#94a3b8';
export const moodLabel = (m: Mood) => MOODS.find((x) => x.value === m)?.label ?? m;
export const moodEmoji = (m: Mood) => MOODS.find((x) => x.value === m)?.emoji ?? '';

export const TRACK_SORT_OPTIONS: { value: TrackSort; label: string }[] = [
  { value: 'createdAt', label: 'Дата на добавяне' },
  { value: 'title', label: 'Заглавие' },
  { value: 'artist', label: 'Изпълнител' },
  { value: 'bpm', label: 'Темпо (BPM)' },
  { value: 'energy', label: 'Енергия' },
];

export const MIX_SORT_OPTIONS: { value: MixSort; label: string }[] = [
  { value: 'createdAt', label: 'Най-нови' },
  { value: 'name', label: 'Име' },
  { value: 'rating', label: 'Оценка' },
  { value: 'playCount', label: 'Брой пускания' },
  { value: 'compatibility', label: 'Хармоничен резултат' },
];

/** Цветовете на двата дека – ползват се навсякъде за A (розово) и B (циан). */
export const DECK_COLORS = { a: '#ff3d8b', b: '#22d3ee' } as const;
