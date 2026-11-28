import { useMutation, useQueryClient } from '@tanstack/react-query';
import { http } from '../../api/axiosClient';
import { queryKeys } from '../../api/queryKeys';

/** POST /api/mixes/:id/play – брои пусканията на микса (за класацията на началната страница). */
export function useRegisterMixPlay() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const { data } = await http.post<{ id: number; playCount: number }>(`/mixes/${id}/play`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.mixes.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.stats });
    },
  });
}
