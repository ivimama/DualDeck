// ════════════════════════════════════════════════════════════════
//  Библиотека – тук са операциите с данни:
//   • ТЪРСЕНЕ    – по заглавие/изпълнител (на сървъра, с debounce)
//   • ФИЛТРИРАНЕ – по жанр, настроение, само любими (на сървъра)
//   • СОРТИРАНЕ  – по заглавие, изпълнител, BPM, енергия, дата (на сървъра)
//   • ГРУПИРАНЕ  – по жанр или настроение (на клиента)
//  + CRUD: добавяне, редакция, изтриване, любими
// ════════════════════════════════════════════════════════════════
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import GridViewRoundedIcon from '@mui/icons-material/GridViewRounded';
import LibraryMusicRoundedIcon from '@mui/icons-material/LibraryMusicRounded';
import MoodRoundedIcon from '@mui/icons-material/MoodRounded';
import SegmentRoundedIcon from '@mui/icons-material/SegmentRounded';
import TableRowsRoundedIcon from '@mui/icons-material/TableRowsRounded';
import { Button, LinearProgress, ToggleButton, ToggleButtonGroup, Tooltip, useMediaQuery, useTheme } from '@mui/material';
import { useState } from 'react';
import { getErrorMessage } from '../api/getErrorMessage';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { CardsSkeleton } from '../components/common/LoadingState';
import { PageHeader } from '../components/common/PageHeader';
import { TrackCardGrid } from '../components/tracks/TrackCard';
import { TrackFilters } from '../components/tracks/TrackFilters';
import { TrackFormDialog } from '../components/tracks/TrackFormDialog';
import { TrackGroupedView } from '../components/tracks/TrackGroupedView';
import { TrackTable } from '../components/tracks/TrackTable';
import { useNotify } from '../hooks/common/useNotify';
import { useDebounce } from '../hooks/common/useDebounce';
import { useDeleteTrack } from '../hooks/tracks/useDeleteTrack';
import { useGetTracks } from '../hooks/tracks/useGetTracks';
import type { Track, TrackFilters as Filters } from '../types/track';

type ViewMode = 'table' | 'cards' | 'genre' | 'mood';

const DEFAULT_FILTERS: Filters = { q: '', genre: '', mood: '', favorite: false, sort: 'createdAt', order: 'desc' };

export default function LibraryPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const notify = useNotify();

  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [view, setView] = useState<ViewMode | null>(null); // null = автоматично (карти на телефон)
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Track | null>(null);
  const [deleting, setDeleting] = useState<Track | null>(null);

  // Търсенето чака 350 ms след последния натиснат клавиш
  const debouncedQ = useDebounce(filters.q);
  const tracks = useGetTracks({ ...filters, q: debouncedQ });
  const deleteTrack = useDeleteTrack();

  const activeView: ViewMode = view ?? (isMobile ? 'cards' : 'table');
  const hasFilters = JSON.stringify(filters) !== JSON.stringify(DEFAULT_FILTERS);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (track: Track) => {
    setEditing(track);
    setFormOpen(true);
  };

  const confirmDelete = () => {
    if (!deleting) return;
    deleteTrack.mutate(deleting.id, {
      onSuccess: () => {
        notify(`„${deleting.title}“ е изтрита`);
        setDeleting(null);
      },
      onError: (err) => notify(getErrorMessage(err), 'error'),
    });
  };

  const renderList = (list: Track[]) => {
    switch (activeView) {
      case 'cards':
        return <TrackCardGrid tracks={list} onEdit={openEdit} onDelete={setDeleting} />;
      case 'genre':
      case 'mood':
        return <TrackGroupedView tracks={list} groupByField={activeView} onEdit={openEdit} onDelete={setDeleting} />;
      default:
        return <TrackTable tracks={list} onEdit={openEdit} onDelete={setDeleting} />;
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Библиотека"
        title="Твоите песни"
        actions={
          <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={openCreate}>
            Добави песен
          </Button>
        }
      />

      <div className="space-y-4">
        <TrackFilters value={filters} onChange={setFilters} />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-zinc-400">
            {tracks.data ? `Показани ${tracks.data.length} песни` : ' '}
            {hasFilters && (
              <Button size="small" className="ml-2" onClick={() => setFilters(DEFAULT_FILTERS)}>
                Изчисти филтрите
              </Button>
            )}
          </p>
          <ToggleButtonGroup
            size="small"
            exclusive
            value={activeView}
            onChange={(_, v: ViewMode | null) => v && setView(v)}
            aria-label="Изглед"
          >
            <ToggleButton value="table" aria-label="Таблица">
              <Tooltip title="Таблица"><TableRowsRoundedIcon fontSize="small" /></Tooltip>
            </ToggleButton>
            <ToggleButton value="cards" aria-label="Карти">
              <Tooltip title="Карти"><GridViewRoundedIcon fontSize="small" /></Tooltip>
            </ToggleButton>
            <ToggleButton value="genre" aria-label="Групирай по жанр">
              <Tooltip title="Групирай по жанр"><SegmentRoundedIcon fontSize="small" /></Tooltip>
            </ToggleButton>
           { /* <ToggleButton value="mood" aria-label="Групирай по настроение">
              <Tooltip title="Групирай по настроение"><MoodRoundedIcon fontSize="small" /></Tooltip>
            </ToggleButton> */}
          </ToggleButtonGroup>
        </div>

        {/* Тънка лента, докато се тегли нов резултат (старите данни остават видими) */}
        <div className="h-1">{tracks.isFetching && !tracks.isPending && <LinearProgress />}</div>

        {tracks.isPending && <CardsSkeleton />}
        {tracks.isError && <ErrorState error={tracks.error} title="Песните не се заредиха" onRetry={() => tracks.refetch()} />}

        {tracks.data && tracks.data.length === 0 && (
          <EmptyState
            icon={<LibraryMusicRoundedIcon fontSize="inherit" />}
            title={hasFilters ? 'Нищо не отговаря на филтрите' : 'Библиотеката е празна'}
            description={hasFilters ? 'Опитай с друга дума или махни някой филтър.' : 'Добави първата си песен с YouTube линк.'}
            action={
              hasFilters ? (
                <Button onClick={() => setFilters(DEFAULT_FILTERS)}>Изчисти филтрите</Button>
              ) : (
                <Button variant="contained" onClick={openCreate}>Добави песен</Button>
              )
            }
          />
        )}

        {tracks.data && tracks.data.length > 0 && renderList(tracks.data)}
      </div>

      {formOpen && <TrackFormDialog track={editing} onClose={() => setFormOpen(false)} />}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Изтриване на песен"
        message={`Сигурен ли си, че искаш да изтриеш „${deleting?.title}“? Миксовете с тази песен също ще бъдат изтрити.`}
        loading={deleteTrack.isPending}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}
