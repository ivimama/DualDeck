// Малки преизползваеми „етикети“ за песен: жанр, настроение, ключ, BPM, енергия.
import { Chip, Tooltip } from '@mui/material';
import type { Genre, Mood } from '../../types/track';
import { keyColor, musicalName } from '../../utils/camelot';
import { genreColor, genreLabel, moodEmoji, moodLabel } from '../../utils/constants';

export function GenreChip({ genre, size = 'small' }: { genre: Genre; size?: 'small' | 'medium' }) {
  const color = genreColor(genre);
  return (
    <Chip
      size={size}
      label={genreLabel(genre)}
      variant="outlined"
      sx={{ borderColor: `${color}66`, color, backgroundColor: `${color}14` }}
    />
  );
}

export function MoodChip({ mood, size = 'small' }: { mood: Mood; size?: 'small' | 'medium' }) {
  return <Chip size={size} label={`${moodEmoji(mood)} ${moodLabel(mood)}`} variant="outlined" />;
}

/** Ключ по Camelot (напр. 8A) с цвета от колелото и музикалното име в tooltip. */
export function KeyChip({ camelotKey, size = 'small' }: { camelotKey: string; size?: 'small' | 'medium' }) {
  const color = keyColor(camelotKey);
  return (
    <Tooltip title={`Тоналност: ${musicalName(camelotKey)}`}>
      <Chip
        size={size}
        label={camelotKey}
        sx={{ fontFamily: '"JetBrains Mono", monospace', backgroundColor: `${color}26`, color, border: `1px solid ${color}80` }}
      />
    </Tooltip>
  );
}

export function BpmTag({ bpm }: { bpm: number }) {
  return (
    <span className="font-mono text-sm tabular-nums text-zinc-200">
      {bpm}
      <span className="ml-1 text-[10px] uppercase text-zinc-500">bpm</span>
    </span>
  );
}

/** Енергия 1–10 като малки чертички. */
export function EnergyMeter({ energy }: { energy: number }) {
  return (
    <Tooltip title={`Енергия: ${energy}/10`}>
      <span className="inline-flex items-end gap-[2px]" aria-label={`Енергия ${energy} от 10`}>
        {Array.from({ length: 10 }, (_, i) => (
          <span
            key={i}
            className={`w-[3px] rounded-sm ${i < energy ? 'bg-gradient-to-t from-deck-a to-deck-b' : 'bg-white/10'}`}
            style={{ height: 4 + i * 1.2 }}
          />
        ))}
      </span>
    </Tooltip>
  );
}
