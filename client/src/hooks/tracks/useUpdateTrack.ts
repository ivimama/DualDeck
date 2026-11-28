import { useMutation, useQueryClient } from '@tanstack/react-query';
import { http } from '../../api/axiosClient';
import { queryKeys } from '../../api/queryKeys';
import type { Track, TrackInput } from '../../types/track';

/** PUT /api/tracks/:id – редакция на песен. */
export function useUpdateTrack() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, input }: { id: number; input: TrackInput }) => {
      const { data } = await http.put<Track>(`/tracks/${id}`, input);
      return data;
    },
    onSuccess: (updated) => {
      // Записваме новата версия директно в кеша на детайлната страница...
      queryClient.setQueryData(queryKeys.tracks.detail(updated.id), updated);
      // ...и маркираме всичко останало като остаряло
      queryClient.invalidateQueries({ queryKey: queryKeys.tracks.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.mixes.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.stats });
    },
  });
}
