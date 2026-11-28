import { useMutation, useQueryClient } from '@tanstack/react-query';
import { http } from '../../api/axiosClient';
import { queryKeys } from '../../api/queryKeys';
import type { Track } from '../../types/track';

/**
 * PATCH /api/tracks/:id/favorite – с „оптимистично обновяване“:
 * звездата светва веднага, без да чакаме сървъра. Ако заявката
 * се провали, връщаме старото състояние (rollback).
 */
export function useToggleFavorite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const { data } = await http.patch<Track>(`/tracks/${id}/favorite`);
      return data;
    },

    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.tracks.all });

      // Снимка на текущите данни – за rollback
      const previousLists = queryClient.getQueriesData<Track[]>({ queryKey: queryKeys.tracks.lists() });
      const previousDetail = queryClient.getQueryData<Track>(queryKeys.tracks.detail(id));

      const flip = (t: Track) => (t.id === id ? { ...t, isFavorite: !t.isFavorite } : t);
      queryClient.setQueriesData<Track[]>({ queryKey: queryKeys.tracks.lists() }, (old) => old?.map(flip));
      if (previousDetail) queryClient.setQueryData(queryKeys.tracks.detail(id), flip(previousDetail));

      return { previousLists, previousDetail };
    },

    onError: (_error, id, context) => {
      context?.previousLists.forEach(([key, data]) => queryClient.setQueryData(key, data));
      if (context?.previousDetail) queryClient.setQueryData(queryKeys.tracks.detail(id), context.previousDetail);
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tracks.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.stats });
    },
  });
}
