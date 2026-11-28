import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { http } from '../../api/axiosClient';
import { queryKeys } from '../../api/queryKeys';
import type { Mix, MixFilters } from '../../types/mix';
import { cleanParams } from '../../utils/format';

/** GET /api/mixes – запазените миксове с търсене, филтър по оценка и сортиране. */
export function useGetMixes(filters: Partial<MixFilters> = {}) {
  return useQuery({
    queryKey: queryKeys.mixes.list(filters),
    queryFn: async () => {
      const { data } = await http.get<Mix[]>('/mixes', { params: cleanParams(filters) });
      return data;
    },
    placeholderData: keepPreviousData,
  });
}
