import { useQuery } from '@tanstack/react-query';
import { http } from '../../api/axiosClient';
import { queryKeys } from '../../api/queryKeys';
import type { PairMatch } from '../../types/match';

interface RandomMatchParams {
  genre: string;
  minScore: number;
  /** Брояч на завъртанията – всяко ново число = нов ключ = нова заявка */
  spin: number;
}

/** GET /api/match/random – Mashup рулетката. Не тегли нищо, докато spin е 0. */
export function useGetRandomMatch({ genre, minScore, spin }: RandomMatchParams) {
  return useQuery({
    queryKey: queryKeys.match.random({ genre, minScore, spin }),
    queryFn: async () => {
      const { data } = await http.get<PairMatch>('/match/random', {
        params: { minScore, ...(genre ? { genre } : {}) },
      });
      return data;
    },
    enabled: spin > 0,
    staleTime: Infinity, // резултатът от едно завъртане не се променя
  });
}
