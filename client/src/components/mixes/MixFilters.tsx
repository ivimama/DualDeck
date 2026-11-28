// Филтри за миксовете: търсене, минимална оценка, сортиране, посока.
import ArrowDownwardRoundedIcon from '@mui/icons-material/ArrowDownwardRounded';
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { FormControl, IconButton, InputAdornment, InputLabel, MenuItem, Select, TextField, Tooltip } from '@mui/material';
import type { MixFilters as Filters, MixSort } from '../../types/mix';
import { MIX_SORT_OPTIONS } from '../../utils/constants';

export function MixFilters({ value, onChange }: { value: Filters; onChange: (next: Filters) => void }) {
  const set = <K extends keyof Filters>(key: K, v: Filters[K]) => onChange({ ...value, [key]: v });

  return (
    <div className="grid grid-cols-1 gap-3 rounded-2xl border border-line bg-panel/70 p-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1.2fr_auto] lg:items-center">
      <TextField
        size="small"
        label="Търси по име, песен или изпълнител"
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
        <InputLabel id="min-rating">Мин. оценка</InputLabel>
        <Select
          labelId="min-rating"
          label="Мин. оценка"
          value={value.minRating}
          onChange={(e) => set('minRating', String(e.target.value) === '' ? '' : Number(e.target.value))}
        >
          <MenuItem value="">Всички</MenuItem>
          {[5, 4, 3, 2, 1].map((r) => (
            <MenuItem key={r} value={r}>
              {'★'.repeat(r)} и нагоре
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      <FormControl size="small">
        <InputLabel id="mix-sort">Сортирай по</InputLabel>
        <Select labelId="mix-sort" label="Сортирай по" value={value.sort} onChange={(e) => set('sort', e.target.value as MixSort)}>
          {MIX_SORT_OPTIONS.map((o) => (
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
    </div>
  );
}
