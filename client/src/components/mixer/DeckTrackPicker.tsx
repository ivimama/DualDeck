// Избор на песен за дек: от библиотеката (MUI Autocomplete) или с поставен YouTube линк.
import LinkRoundedIcon from '@mui/icons-material/LinkRounded';
import { Autocomplete, Button, IconButton, TextField, Tooltip } from '@mui/material';
import { useState } from 'react';
import type { MixTrack } from '../../types/mix';
import type { Track } from '../../types/track';
import { extractYouTubeId, thumbnailUrl } from '../../utils/youtube';
import { KeyChip } from '../tracks/TrackChips';

interface DeckTrackPickerProps {
  tracks: Track[];
  loading: boolean;
  value: MixTrack | null;
  onPickTrack: (track: Track) => void;
  onPickVideo: (videoId: string) => void;
}

export function DeckTrackPicker({ tracks, loading, value, onPickTrack, onPickVideo }: DeckTrackPickerProps) {
  const [urlMode, setUrlMode] = useState(false);
  const [url, setUrl] = useState('');
  const [urlError, setUrlError] = useState('');

  const selected = value ? (tracks.find((t) => t.id === value.id) ?? null) : null;

  const loadUrl = () => {
    const id = extractYouTubeId(url);
    if (!id) {
      setUrlError('Невалиден YouTube линк');
      return;
    }
    // Ако видеото вече е в библиотеката – зареждаме него (с BPM, ключ и т.н.)
    const known = tracks.find((t) => t.youtubeId === id);
    if (known) onPickTrack(known);
    else onPickVideo(id);
    setUrl('');
    setUrlError('');
    setUrlMode(false);
  };

  if (urlMode) {
    return (
      <div className="flex gap-2">
        <TextField
          size="small"
          fullWidth
          autoFocus
          label="YouTube линк"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && loadUrl()}
          error={Boolean(urlError)}
          helperText={urlError}
        />
        <Button variant="contained" onClick={loadUrl} className="h-10 shrink-0">
          Зареди
        </Button>
        <Button color="inherit" onClick={() => setUrlMode(false)} className="h-10 shrink-0">
          Отказ
        </Button>
      </div>
    );
  }

  return (
    <div className="flex gap-2">
      <Autocomplete
        className="flex-1"
        size="small"
        options={tracks}
        loading={loading}
        value={selected}
        onChange={(_, track) => track && onPickTrack(track)}
        getOptionLabel={(t) => `${t.artist} – ${t.title}`}
        isOptionEqualToValue={(a, b) => a.id === b.id}
        noOptionsText="Няма такава песен"
        loadingText="Зареждане…"
        renderOption={(props, t) => {
          const { key, ...rest } = props;
          return (
            <li key={key} {...rest} className={`${rest.className ?? ''} flex gap-3`}>
              <img src={thumbnailUrl(t.youtubeId)} alt="" className="h-8 w-12 shrink-0 rounded object-cover" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm">{t.title}</div>
                <div className="truncate text-xs text-zinc-400">
                  {t.artist} · {t.bpm} BPM
                </div>
              </div>
              <KeyChip camelotKey={t.camelotKey} />
            </li>
          );
        }}
        renderInput={(params) => <TextField {...params} label="Песен от библиотеката" />}
      />
      <Tooltip title="Постави YouTube линк">
        <IconButton onClick={() => setUrlMode(true)} className="border border-line" aria-label="Постави YouTube линк">
          <LinkRoundedIcon />
        </IconButton>
      </Tooltip>
    </div>
  );
}
