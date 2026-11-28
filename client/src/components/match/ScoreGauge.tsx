// Кръгъл индикатор за хармоничния резултат (MUI CircularProgress, determinate).
import { CircularProgress } from '@mui/material';
import { scoreVerdict } from '../../utils/camelot';

export function ScoreGauge({ score, size = 96 }: { score: number; size?: number }) {
  const { color } = scoreVerdict(score);
  return (
    <div className="relative inline-grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <CircularProgress
        variant="determinate"
        value={100}
        size={size}
        thickness={4}
        className="absolute text-white/10"
        sx={{ color: 'rgba(255,255,255,0.1)' }}
      />
      <CircularProgress variant="determinate" value={score} size={size} thickness={4} className="absolute" sx={{ color }} />
      <span className="font-display font-bold text-white" style={{ fontSize: size * 0.28 }}>
        {score}
      </span>
    </div>
  );
}
