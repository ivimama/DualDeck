import { useMutation, useQueryClient } from '@tanstack/react-query';
import { http } from '../../api/axiosClient';
import { queryKeys } from '../../api/queryKeys';
import type { Mix, MixInput } from '../../types/mix';

/** POST /api/mixes – запазва нов микс. */
export function useCreateMix() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: MixInput) => {
      const { data } = await http.post<Mix>('/mixes', input);
      return data;
    },
    onSuccess: (created) => {
      queryClient.setQueryData(queryKeys.mixes.detail(created.id), created);
      queryClient.invalidateQueries({ queryKey: queryKeys.mixes.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.tracks.all }); // /tracks/:id/mixes
      queryClient.invalidateQueries({ queryKey: queryKeys.stats });
    },
  });
}
