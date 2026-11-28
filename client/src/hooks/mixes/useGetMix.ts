import { useQuery } from '@tanstack/react-query';
import { http } from '../../api/axiosClient';
import { queryKeys } from '../../api/queryKeys';
import type { Mix } from '../../types/mix';

/** GET /api/mixes/:id – един микс (динамичната страница /mixer/:mixId). */
export function useGetMix(id: number | null) {
  return useQuery({
    queryKey: queryKeys.mixes.detail(id ?? 0),
    queryFn: async () => {
      const { data } = await http.get<Mix>(`/mixes/${id}`);
      return data;
    },
    enabled: id !== null && id > 0,
  });
}
