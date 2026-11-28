// Кросфейдър – плъзгач между дек A и дек B (MUI Slider).
import { Button, Slider } from '@mui/material';
import { DECK_COLORS } from '../../utils/constants';

interface CrossfaderProps {
  value: number;
  onChange: (value: number) => void;
  volumes: { a: number; b: number };
}

function Meter({ value, color }: { value: number; color: string }) {
  return (
    <div className="flex h-16 w-2.5 items-end overflow-hidden rounded-full bg-white/10" aria-hidden>
      <div className="w-full rounded-full transition-[height] duration-150" style={{ height: `${value}%`, backgroundColor: color }} />
    </div>
  );
}

export function Crossfader({ value, onChange, volumes }: CrossfaderProps) {
  return (
    <div className="flex items-center gap-4">
      <Meter value={volumes.a} color={DECK_COLORS.a} />
      <div className="flex-1">
        <div className="mb-1 flex justify-between font-mono text-xs text-zinc-400">
          <span style={{ color: DECK_COLORS.a }}>A {volumes.a}%</span>
          <span className="uppercase tracking-widest">кросфейдър</span>
          <span style={{ color: DECK_COLORS.b }}>{volumes.b}% B</span>
        </div>
        <Slider
          value={value}
          min={0}
          max={100}
          onChange={(_, v) => onChange(v as number)}
          aria-label="Кросфейдър"
          track={false}
          sx={{
            height: 10,
            '& .MuiSlider-rail': {
              opacity: 1,
              background: `linear-gradient(90deg, ${DECK_COLORS.a}, #3f3f46 50%, ${DECK_COLORS.b})`,
            },
            '& .MuiSlider-thumb': {
              width: 18,
              height: 38,
              borderRadius: '6px',
              backgroundColor: '#e4e4e7',
              boxShadow: '0 4px 14px rgba(0,0,0,.6)',
            },
          }}
        />
        <div className="flex justify-between">
          <Button size="small" onClick={() => onChange(0)} sx={{ color: DECK_COLORS.a }}>
            Само A
          </Button>
          <Button size="small" color="inherit" onClick={() => onChange(50)}>
            Център
          </Button>
          <Button size="small" onClick={() => onChange(100)} sx={{ color: DECK_COLORS.b }}>
            Само B
          </Button>
        </div>
      </div>
      <Meter value={volumes.b} color={DECK_COLORS.b} />
    </div>
  );
}
