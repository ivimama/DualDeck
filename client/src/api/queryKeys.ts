// ════════════════════════════════════════════════════════════════
//  Всички React Query ключове на едно място.
//  Ключът е „адресът“ на данните в кеша. Ако два компонента ползват
//  един и същ ключ, заявката се прави само веднъж.
//  invalidateQueries({ queryKey: queryKeys.tracks.all }) инвалидира
//  ВСИЧКО, което започва с ['tracks'] – списъци, детайли, мачове.
// ════════════════════════════════════════════════════════════════
import type { MixFilters } from '../types/mix';
import type { TrackFilters } from '../types/track';

export const queryKeys = {
  tracks: {
    all: ['tracks'] as const,
    lists: () => ['tracks', 'list'] as const,
    list: (filters: Partial<TrackFilters>) => ['tracks', 'list', filters] as const,
    detail: (id: number) => ['tracks', 'detail', id] as const,
    matches: (id: number, limit: number) => ['tracks', 'matches', id, limit] as const,
    mixes: (id: number) => ['tracks', 'mixes', id] as const,
  },
  mixes: {
    all: ['mixes'] as const,
    list: (filters: Partial<MixFilters>) => ['mixes', 'list', filters] as const,
    detail: (id: number) => ['mixes', 'detail', id] as const,
  },
  match: {
    random: (params: { genre: string; minScore: number; spin: number }) => ['match', 'random', params] as const,
    compare: (a: number, b: number) => ['match', 'compare', a, b] as const,
  },
  stats: ['stats'] as const,
  youtube: {
    oembed: (youtubeId: string) => ['youtube', 'oembed', youtubeId] as const,
    search: (q: string) => ['youtube', 'search', q] as const,
  },
};
