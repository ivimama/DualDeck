import { useQuery } from '@tanstack/react-query';
import { http } from '../../api/axiosClient';
import { queryKeys } from '../../api/queryKeys';
import type { Track } from '../../types/track';

/** GET /api/tracks/:id – една песен (динамичната страница /tracks/:id). */
export function useGetTrack(id: number | null) {
  return useQuery({
    queryKey: queryKeys.tracks.detail(id ?? 0),
    queryFn: async () => {
      const { data } = await http.get<Track>(`/tracks/${id}`);
      return data;
    },
    enabled: id !== null && id > 0, // не пращаме заявка без валидно ID
  });
}
