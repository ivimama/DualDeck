import { useQuery } from '@tanstack/react-query';
import { http } from '../../api/axiosClient';
import { queryKeys } from '../../api/queryKeys';
import type { Mix } from '../../types/mix';

/** GET /api/tracks/:id/mixes – миксовете, в които участва песента. */
export function useGetTrackMixes(id: number | null) {
  return useQuery({
    queryKey: queryKeys.tracks.mixes(id ?? 0),
    queryFn: async () => {
      const { data } = await http.get<Mix[]>(`/tracks/${id}/mixes`);
      return data;
    },
    enabled: id !== null && id > 0,
  });
}
