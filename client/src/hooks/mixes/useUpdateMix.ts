import { useMutation, useQueryClient } from '@tanstack/react-query';
import { http } from '../../api/axiosClient';
import { queryKeys } from '../../api/queryKeys';
import type { Mix, MixInput } from '../../types/mix';

/** PUT /api/mixes/:id – презаписва настройките на съществуващ микс. */
export function useUpdateMix() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, input }: { id: number; input: MixInput }) => {
      const { data } = await http.put<Mix>(`/mixes/${id}`, input);
      return data;
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(queryKeys.mixes.detail(updated.id), updated);
      queryClient.invalidateQueries({ queryKey: queryKeys.mixes.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.tracks.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.stats });
    },
  });
}
