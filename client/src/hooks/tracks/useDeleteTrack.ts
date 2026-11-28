import { useMutation, useQueryClient } from '@tanstack/react-query';
import { http } from '../../api/axiosClient';
import { queryKeys } from '../../api/queryKeys';

/** DELETE /api/tracks/:id – изтрива песен (и миксовете с нея – ON DELETE CASCADE). */
export function useDeleteTrack() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      await http.delete(`/tracks/${id}`);
      return id;
    },
    onSuccess: (id) => {
      queryClient.removeQueries({ queryKey: queryKeys.tracks.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.tracks.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.mixes.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.stats });
    },
  });
}
