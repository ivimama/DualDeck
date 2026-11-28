import { useQuery } from '@tanstack/react-query';
import { http } from '../../api/axiosClient';
import { queryKeys } from '../../api/queryKeys';
import type { OEmbedResult } from '../../types/youtube';

/**
 * GET /api/youtube/oembed?url= – заглавие и канал на видео по линк.
 * Работи без API ключ. Ползва се за автоматично попълване на формата.
 */
export function useYouTubeOEmbed(youtubeId: string | null) {
  return useQuery({
    queryKey: queryKeys.youtube.oembed(youtubeId ?? ''),
    queryFn: async () => {
      const { data } = await http.get<OEmbedResult>('/youtube/oembed', { params: { url: youtubeId } });
      return data;
    },
    enabled: Boolean(youtubeId),
    staleTime: Infinity,
  });
}
