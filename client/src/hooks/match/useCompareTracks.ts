import { useQuery } from '@tanstack/react-query';
import { http } from '../../api/axiosClient';
import { queryKeys } from '../../api/queryKeys';
import type { PairMatch } from '../../types/match';

/** GET /api/match/compare?a=&b= – хармоничен резултат за две конкретни песни. */
export function useCompareTracks(a: number | null | undefined, b: number | null | undefined) {
  const valid = Boolean(a && b && a !== b);

  return useQuery({
    queryKey: queryKeys.match.compare(a ?? 0, b ?? 0),
    queryFn: async () => {
      const { data } = await http.get<PairMatch>('/match/compare', { params: { a, b } });
      return data;
    },
    enabled: valid,
  });
}
