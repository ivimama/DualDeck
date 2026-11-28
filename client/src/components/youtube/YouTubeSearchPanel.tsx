// Търсене в YouTube (през бекенда → YouTube Data API v3).
// Ако няма YOUTUBE_API_KEY, бекендът връща 503 и тук се показва съобщението.
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { InputAdornment, LinearProgress, List, ListItemButton, TextField } from '@mui/material';
import { useState } from 'react';
import { useDebounce } from '../../hooks/common/useDebounce';
import { useYouTubeSearch } from '../../hooks/youtube/useYouTubeSearch';
import type { YouTubeSearchResult } from '../../types/youtube';
import { ErrorState } from '../common/ErrorState';

export function YouTubeSearchPanel({ onPick }: { onPick: (result: YouTubeSearchResult) => void }) {
  const [q, setQ] = useState('');
  const debounced = useDebounce(q, 500);
  const search = useYouTubeSearch(debounced);

  return (
    <div className="space-y-2 rounded-xl border border-line bg-black/20 p-3">
      <TextField
        size="small"
        fullWidth
        autoFocus
        label="Търси в YouTube"
        placeholder="напр. daft punk around the world"
        value={q}
        onChange={(e) => setQ(e.target.value)}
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
      {search.isFetching && <LinearProgress />}
      {search.isError && <ErrorState error={search.error} title="Търсенето не сработи" />}
      {search.data && search.data.length === 0 && <p className="text-sm text-zinc-400">Няма резултати.</p>}
      {search.data && search.data.length > 0 && (
        <List dense className="max-h-64 overflow-y-auto">
          {search.data.map((r) => (
            <ListItemButton key={r.youtubeId} onClick={() => onPick(r)} className="gap-3 rounded-lg">
              <img src={r.thumbnailUrl} alt="" className="h-10 w-16 shrink-0 rounded object-cover" />
              <div className="min-w-0">
                <div className="truncate text-sm text-white">{r.title}</div>
                <div className="truncate text-xs text-zinc-400">{r.channel}</div>
              </div>
            </ListItemButton>
          ))}
        </List>
      )}
    </div>
  );
}
