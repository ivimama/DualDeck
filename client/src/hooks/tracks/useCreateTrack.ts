import { useMutation, useQueryClient } from '@tanstack/react-query';
import { http } from '../../api/axiosClient';
import { queryKeys } from '../../api/queryKeys';
import type { Track, TrackInput } from '../../types/track';

/** POST /api/tracks – добавя песен. След успех обновява списъците и статистиката. */
export function useCreateTrack() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: TrackInput) => {
      const { data } = await http.post<Track>('/tracks', input);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tracks.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.stats });
    },
  });
}
