import { QueryClient } from '@tanstack/react-query';
import { getErrorStatus } from './getErrorMessage';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000, // 30 сек. данните се смятат за „пресни“ и не се теглят наново
      refetchOnWindowFocus: false,
      // Не повтаряме заявки, които са грешни по наша вина (4xx) – напр. 404
      retry: (failureCount, error) => {
        const status = getErrorStatus(error);
        if (status && status >= 400 && status < 500) return false;
        return failureCount < 1;
      },
    },
  },
});
