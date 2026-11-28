import { useQuery } from '@tanstack/react-query';
import { http } from '../../api/axiosClient';
import { queryKeys } from '../../api/queryKeys';
import type { TrackMatch } from '../../types/match';

/** GET /api/tracks/:id/matches – най-подходящите песни за микс с тази. */
export function useGetTrackMatches(id: number | null, limit = 6) {
  return useQuery({
    queryKey: queryKeys.tracks.matches(id ?? 0, limit),
    queryFn: async () => {
      const { data } = await http.get<TrackMatch[]>(`/tracks/${id}/matches`, { params: { limit } });
      return data;
    },
    enabled: id !== null && id > 0,
  });
}
