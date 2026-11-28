import { useQuery } from '@tanstack/react-query';
import { http } from '../../api/axiosClient';
import { queryKeys } from '../../api/queryKeys';
import type { Stats } from '../../types/stats';

/** GET /api/stats – обобщена статистика (групиране по жанр/настроение на сървъра). */
export function useGetStats() {
  return useQuery({
    queryKey: queryKeys.stats,
    queryFn: async () => {
      const { data } = await http.get<Stats>('/stats');
      return data;
    },
  });
}
