import { useQuery } from '@tanstack/react-query';
import { http } from '../../api/axiosClient';
import { queryKeys } from '../../api/queryKeys';
import type { YouTubeSearchResult } from '../../types/youtube';

/**
 * GET /api/youtube/search?q= – търсене в YouTube през нашия бекенд.
 * Бекендът ползва YouTube Data API v3 с ключ от server/.env.
 */
export function useYouTubeSearch(q: string) {
  const term = q.trim();
  return useQuery({
    queryKey: queryKeys.youtube.search(term),
    queryFn: async () => {
      const { data } = await http.get<YouTubeSearchResult[]>('/youtube/search', { params: { q: term } });
      return data;
    },
    enabled: term.length >= 2,
    staleTime: 5 * 60_000, // търсенето струва квота – кешираме 5 мин.
  });
}
