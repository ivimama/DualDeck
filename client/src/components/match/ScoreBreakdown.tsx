// Разбивка на резултата: ключ / темпо / енергия (MUI LinearProgress).
import { LinearProgress } from '@mui/material';
import type { Compatibility } from '../../types/match';

function Row({ label, value, weight, hint }: { label: string; value: number; weight: string; hint?: string }) {
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between text-sm">
        <span className="text-zinc-300">
          {label} <span className="text-xs text-zinc-500">({weight})</span>
        </span>
        <span className="font-mono text-white">
          {value}
          {hint && <span className="ml-2 text-xs text-zinc-500">{hint}</span>}
        </span>
      </div>
      <LinearProgress variant="determinate" value={value} className="h-2 rounded-full" />
    </div>
  );
}

export function ScoreBreakdown({ compatibility }: { compatibility: Compatibility }) {
  const { breakdown } = compatibility;
  return (
    <div className="space-y-3">
      <Row label="Тоналност" weight="50%" value={breakdown.key} />
      <Row label="Темпо" weight="35%" value={breakdown.bpm} hint={`Δ ${breakdown.bpmDiffPct}%`} />
      <Row label="Енергия" weight="15%" value={breakdown.energy} />
    </div>
  );
}
