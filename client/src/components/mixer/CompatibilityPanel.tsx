// Показва колко хармонично звучат двете заредени песни (GET /api/match/compare).
import { Alert, Chip } from '@mui/material';
import { useCompareTracks } from '../../hooks/match/useCompareTracks';
import { RELATION_INFO, scoreVerdict } from '../../utils/camelot';
import { ErrorState } from '../common/ErrorState';
import { LoadingState } from '../common/LoadingState';
import { ScoreBreakdown } from '../match/ScoreBreakdown';
import { ScoreGauge } from '../match/ScoreGauge';

export function CompatibilityPanel({ trackAId, trackBId }: { trackAId?: number; trackBId?: number }) {
  const compare = useCompareTracks(trackAId, trackBId);

  if (!trackAId || !trackBId) {
    return (
      <Alert severity="info" variant="outlined">
        Зареди песни от библиотеката и в двата дека, за да видиш хармоничния резултат.
      </Alert>
    );
  }
  if (trackAId === trackBId) {
    return <Alert severity="warning">Една и съща песен е заредена в двата дека.</Alert>;
  }
  if (compare.isPending) return <LoadingState compact label="Изчислявам съвместимостта…" />;
  if (compare.isError) return <ErrorState error={compare.error} onRetry={() => compare.refetch()} />;

  const { compatibility } = compare.data;
  const verdict = scoreVerdict(compatibility.total);
  const relation = RELATION_INFO[compatibility.relation];

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <ScoreGauge score={compatibility.total} />
      <div className="flex-1 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-display text-lg" style={{ color: verdict.color }}>
            {verdict.label}
          </span>
          <Chip size="small" label={relation.label} variant="outlined" />
        </div>
        <p className="text-sm text-zinc-400">{relation.description}</p>
        <ScoreBreakdown compatibility={compatibility} />
      </div>
    </div>
  );
}
