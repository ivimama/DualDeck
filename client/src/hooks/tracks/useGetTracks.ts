import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { http } from '../../api/axiosClient';
import { queryKeys } from '../../api/queryKeys';
import type { Track, TrackFilters } from '../../types/track';
import { cleanParams } from '../../utils/format';

/** GET /api/tracks – списък с търсене, филтри и сортиране (на сървъра). */
export function useGetTracks(filters: Partial<TrackFilters> = {}) {
  return useQuery({
    queryKey: queryKeys.tracks.list(filters),
    queryFn: async () => {
      const { data } = await http.get<Track[]>('/tracks', { params: cleanParams(filters) });
      return data;
    },
    // Докато се зарежда новият резултат, показваме стария (таблицата не „мига“)
    placeholderData: keepPreviousData,
  });
}
