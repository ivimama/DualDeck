import { CircularProgress, Skeleton } from '@mui/material';

/** Индикатор за зареждане – ползва се от всички страници. */
export function LoadingState({ label = 'Зареждане…', compact = false }: { label?: string; compact?: boolean }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-3 text-zinc-400 ${compact ? 'py-6' : 'py-20'}`}
    >
      <CircularProgress size={compact ? 24 : 40} />
      <span className="text-sm">{label}</span>
    </div>
  );
}

/** Скелети на карти – докато се зареждат грид изгледите. */
export function CardsSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="overflow-hidden rounded-2xl border border-line bg-panel">
          <Skeleton variant="rectangular" height={150} />
          <div className="space-y-2 p-4">
            <Skeleton width="70%" />
            <Skeleton width="40%" />
          </div>
        </div>
      ))}
    </div>
  );
}
