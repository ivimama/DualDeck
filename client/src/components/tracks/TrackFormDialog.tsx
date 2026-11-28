// ════════════════════════════════════════════════════════════════
//  Диалог за добавяне / редакция на песен.
//  • Поставяш YouTube линк → бекендът (oEmbed) попълва заглавие и изпълнител
//  • Или търсиш директно в YouTube (ако има API ключ)
//  • Валидация и на клиента, и на сървъра (грешките по полета идват от 400)
// ════════════════════════════════════════════════════════════════
import TravelExploreRoundedIcon from '@mui/icons-material/TravelExploreRounded';
import {
  Alert,
  Button,
  Collapse,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  Slider,
  Switch,
  TextField,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { getErrorMessage, getFieldErrors } from '../../api/getErrorMessage';
import { useNotify } from '../../hooks/common/useNotify';
import { useCreateTrack } from '../../hooks/tracks/useCreateTrack';
import { useUpdateTrack } from '../../hooks/tracks/useUpdateTrack';
import { useYouTubeOEmbed } from '../../hooks/youtube/useYouTubeOEmbed';
import type { Genre, Mood, Track, TrackInput } from '../../types/track';
import type { YouTubeSearchResult } from '../../types/youtube';
import { CAMELOT_KEYS, musicalName } from '../../utils/camelot';
import { GENRES, MOODS } from '../../utils/constants';
import { extractYouTubeId, thumbnailUrl } from '../../utils/youtube';
import { YouTubeSearchPanel } from '../youtube/YouTubeSearchPanel';

interface FormState {
  youtube: string;
  title: string;
  artist: string;
  genre: Genre;
  mood: Mood;
  bpm: string;
  camelotKey: string;
  energy: number;
  isFavorite: boolean;
}

const EMPTY: FormState = {
  youtube: '',
  title: '',
  artist: '',
  genre: 'pop',
  mood: 'energetic',
  bpm: '120',
  camelotKey: '8A',
  energy: 6,
  isFavorite: false,
};

const fromTrack = (t: Track): FormState => ({
  youtube: `https://www.youtube.com/watch?v=${t.youtubeId}`,
  title: t.title,
  artist: t.artist,
  genre: t.genre,
  mood: t.mood,
  bpm: String(t.bpm),
  camelotKey: t.camelotKey,
  energy: t.energy,
  isFavorite: t.isFavorite,
});

function validate(form: FormState): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!extractYouTubeId(form.youtube)) errors.youtube = 'Постави валиден YouTube линк или 11-символно ID';
  if (!form.title.trim()) errors.title = 'Въведи заглавие';
  if (!form.artist.trim()) errors.artist = 'Въведи изпълнител';
  const bpm = Number(form.bpm);
  if (!Number.isInteger(bpm) || bpm < 40 || bpm > 250) errors.bpm = 'Цяло число между 40 и 250';
  return errors;
}

interface TrackFormDialogProps {
  /** Ако е подадена песен – режим „Редакция“ */
  track?: Track | null;
  onClose: () => void;
  onSaved?: (track: Track) => void;
}

export function TrackFormDialog({ track, onClose, onSaved }: TrackFormDialogProps) {
  const isEdit = Boolean(track);
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const notify = useNotify();

  const [form, setForm] = useState<FormState>(track ? fromTrack(track) : EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showSearch, setShowSearch] = useState(false);

  const createTrack = useCreateTrack();
  const updateTrack = useUpdateTrack();
  const saving = createTrack.isPending || updateTrack.isPending;
  const mutationError = createTrack.error ?? updateTrack.error;

  // ── Автоматично попълване от YouTube (oEmbed) ─────────────────
  const youtubeId = extractYouTubeId(form.youtube);
  const oembed = useYouTubeOEmbed(isEdit ? null : youtubeId);
  const autofilledFor = useRef<string | null>(null);

  useEffect(() => {
    const data = oembed.data;
    if (!data || autofilledFor.current === data.youtubeId) return;
    autofilledFor.current = data.youtubeId;
    setForm((f) => ({
      ...f,
      title: f.title || data.suggested.title,
      artist: f.artist || data.suggested.artist,
    }));
  }, [oembed.data]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: '' }));
  };

  const handlePick = (r: YouTubeSearchResult) => {
    autofilledFor.current = r.youtubeId;
    setForm((f) => ({
      ...f,
      youtube: `https://www.youtube.com/watch?v=${r.youtubeId}`,
      title: r.suggested.title,
      artist: r.suggested.artist,
    }));
    setShowSearch(false);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const clientErrors = validate(form);
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) return;

    const input: TrackInput = {
      youtube: form.youtube,
      title: form.title.trim(),
      artist: form.artist.trim(),
      genre: form.genre,
      mood: form.mood,
      bpm: Number(form.bpm),
      camelotKey: form.camelotKey,
      energy: form.energy,
      isFavorite: form.isFavorite,
    };

    const options = {
      onSuccess: (saved: Track) => {
        notify(isEdit ? 'Промените са запазени' : `„${saved.title}“ е добавена в библиотеката`);
        onSaved?.(saved);
        onClose();
      },
      onError: (err: unknown) => setErrors(getFieldErrors(err)),
    };

    if (track) updateTrack.mutate({ id: track.id, input }, options);
    else createTrack.mutate(input, options);
  };

  return (
    <Dialog open onClose={saving ? undefined : onClose} fullScreen={fullScreen} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle className="font-display">{isEdit ? 'Редакция на песен' : 'Нова песен'}</DialogTitle>

        <DialogContent className="space-y-4">
          {/* YouTube линк + търсене */}
          <div className="space-y-2 pt-2">
            <div className="flex gap-2">
              <TextField
                label="YouTube линк или ID"
                placeholder="https://www.youtube.com/watch?v=..."
                fullWidth
                required
                value={form.youtube}
                onChange={(e) => set('youtube', e.target.value)}
                error={Boolean(errors.youtube)}
                helperText={errors.youtube || (isEdit ? 'Смени линка, ако искаш друго видео' : 'Заглавието и изпълнителят ще се попълнят автоматично')}
              />
              <Button
                variant={showSearch ? 'contained' : 'outlined'}
                onClick={() => setShowSearch((s) => !s)}
                className="h-14 shrink-0"
                aria-label="Търси в YouTube"
              >
                <TravelExploreRoundedIcon />
              </Button>
            </div>
            <Collapse in={showSearch} unmountOnExit>
              <YouTubeSearchPanel onPick={handlePick} />
            </Collapse>

            {youtubeId && (
              <div className="flex items-center gap-3 rounded-xl border border-line bg-black/20 p-2">
                <img src={thumbnailUrl(youtubeId)} alt="" className="h-12 w-20 rounded object-cover" />
                <div className="min-w-0 text-sm">
                  {oembed.isFetching && <span className="text-zinc-400">Проверявам видеото…</span>}
                  {oembed.data && (
                    <>
                      <div className="truncate text-white">{oembed.data.rawTitle}</div>
                      <div className="truncate text-xs text-zinc-400">{oembed.data.channel}</div>
                    </>
                  )}
                  {oembed.isError && <span className="text-amber-400">{getErrorMessage(oembed.error)}</span>}
                  {isEdit && <span className="font-mono text-xs text-zinc-400">ID: {youtubeId}</span>}
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField
              label="Заглавие"
              required
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              error={Boolean(errors.title)}
              helperText={errors.title}
            />
            <TextField
              label="Изпълнител"
              required
              value={form.artist}
              onChange={(e) => set('artist', e.target.value)}
              error={Boolean(errors.artist)}
              helperText={errors.artist}
            />

            <FormControl>
              <InputLabel id="form-genre">Жанр</InputLabel>
              <Select labelId="form-genre" label="Жанр" value={form.genre} onChange={(e) => set('genre', e.target.value as Genre)}>
                {GENRES.map((g) => (
                  <MenuItem key={g.value} value={g.value}>
                    {g.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl>
              <InputLabel id="form-mood">Настроение</InputLabel>
              <Select labelId="form-mood" label="Настроение" value={form.mood} onChange={(e) => set('mood', e.target.value as Mood)}>
                {MOODS.map((m) => (
                  <MenuItem key={m.value} value={m.value}>
                    {m.emoji} {m.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              label="Темпо (BPM)"
              type="number"
              required
              value={form.bpm}
              onChange={(e) => set('bpm', e.target.value)}
              error={Boolean(errors.bpm)}
              helperText={errors.bpm}
              slotProps={{ htmlInput: { min: 40, max: 250 } }}
            />

            <FormControl error={Boolean(errors.camelotKey)}>
              <InputLabel id="form-key">Ключ (Camelot)</InputLabel>
              <Select
                labelId="form-key"
                label="Ключ (Camelot)"
                value={form.camelotKey}
                onChange={(e) => set('camelotKey', e.target.value)}
                renderValue={(k) => `${k} · ${musicalName(k)}`}
                MenuProps={{ slotProps: { paper: { className: 'max-h-80' } } }}
              >
                {CAMELOT_KEYS.map((k) => (
                  <MenuItem key={k} value={k} className="gap-3">
                    <span className="w-10 font-mono">{k}</span>
                    <span className="text-zinc-400">{musicalName(k)}</span>
                  </MenuItem>
                ))}
              </Select>
              <FormHelperText>{errors.camelotKey || 'Не го знаеш? Потърси песента в tunebat.com'}</FormHelperText>
            </FormControl>
          </div>

          <div>
            <p className="mb-1 text-sm text-zinc-300">
              Енергия: <span className="font-mono text-white">{form.energy}/10</span>
            </p>
            <Slider
              value={form.energy}
              min={1}
              max={10}
              step={1}
              marks
              onChange={(_, v) => set('energy', v as number)}
              aria-label="Енергия"
            />
          </div>

          <FormControlLabel
            control={<Switch checked={form.isFavorite} onChange={(e) => set('isFavorite', e.target.checked)} />}
            label="Любима песен"
          />

          {mutationError && <Alert severity="error">{getErrorMessage(mutationError)}</Alert>}
        </DialogContent>

        <DialogActions className="px-6 pb-4">
          <Button onClick={onClose} color="inherit" disabled={saving}>
            Отказ
          </Button>
          <Button type="submit" variant="contained" disabled={saving}>
            {saving ? 'Запазване…' : isEdit ? 'Запази' : 'Добави'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
