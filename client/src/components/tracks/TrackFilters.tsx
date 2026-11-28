// Лента с филтри за библиотеката: търсене, жанр, настроение, сортиране, посока, само любими.
import ArrowDownwardRoundedIcon from '@mui/icons-material/ArrowDownwardRounded';
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import {
  FormControl,
  FormControlLabel,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Switch,
  TextField,
  Tooltip,
} from '@mui/material';
import type { Genre, Mood, TrackFilters as Filters, TrackSort } from '../../types/track';
import { GENRES, MOODS, TRACK_SORT_OPTIONS } from '../../utils/constants';

interface TrackFiltersProps {
  value: Filters;
  onChange: (next: Filters) => void;
}

export function TrackFilters({ value, onChange }: TrackFiltersProps) {
  const set = <K extends keyof Filters>(key: K, v: Filters[K]) => onChange({ ...value, [key]: v });

  return (
    <div className="grid grid-cols-1 gap-3 rounded-2xl border border-line bg-panel/70 p-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1.2fr_auto_auto] lg:items-center">
      <TextField
        size="small"
        label="Търси по заглавие или изпълнител"
        value={value.q}
        onChange={(e) => set('q', e.target.value)}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchRoundedIcon fontSize="small" />
              </InputAdornment>
            ),
          },
        }}
      />

      <FormControl size="small">
        <InputLabel id="genre-label">Жанр</InputLabel>
        <Select
          labelId="genre-label"
          label="Жанр"
          value={value.genre}
          onChange={(e) => set('genre', e.target.value as Genre | '')}
        >
          <MenuItem value="">Всички</MenuItem>
          {GENRES.map((g) => (
            <MenuItem key={g.value} value={g.value}>
              {g.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <FormControl size="small">
        <InputLabel id="mood-label">Настроение</InputLabel>
        <Select
          labelId="mood-label"
          label="Настроение"
          value={value.mood}
          onChange={(e) => set('mood', e.target.value as Mood | '')}
        >
          <MenuItem value="">Всички</MenuItem>
          {MOODS.map((m) => (
            <MenuItem key={m.value} value={m.value}>
              {m.emoji} {m.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <FormControl size="small">
        <InputLabel id="sort-label">Сортирай по</InputLabel>
        <Select
          labelId="sort-label"
          label="Сортирай по"
          value={value.sort}
          onChange={(e) => set('sort', e.target.value as TrackSort)}
        >
          {TRACK_SORT_OPTIONS.map((o) => (
            <MenuItem key={o.value} value={o.value}>
              {o.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <Tooltip title={value.order === 'asc' ? 'Възходящо' : 'Низходящо'}>
        <IconButton
          onClick={() => set('order', value.order === 'asc' ? 'desc' : 'asc')}
          aria-label="Смени посоката на сортиране"
          className="justify-self-start border border-line"
        >
          {value.order === 'asc' ? <ArrowUpwardRoundedIcon /> : <ArrowDownwardRoundedIcon />}
        </IconButton>
      </Tooltip>

      <FormControlLabel
        className="m-0"
        control={<Switch checked={value.favorite} onChange={(e) => set('favorite', e.target.checked)} />}
        label="Само любими"
      />
    </div>
  );
}
