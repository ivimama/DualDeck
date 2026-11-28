// ════════════════════════════════════════════════════════════════
//  ДИНАМИЧНА страница /tracks/:id
//  • useParams() взима :id от адреса
//  • 3 заявки: песента, най-добрите ѝ партньори, миксовете с нея
//  • Ако песента не съществува (404) → показваме „не е намерена“
// ════════════════════════════════════════════════════════════════
import AlbumRoundedIcon from '@mui/icons-material/AlbumRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import { Button, Card, CardActionArea, CardContent, LinearProgress } from '@mui/material';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { getErrorMessage, getErrorStatus } from '../api/getErrorMessage';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { LoadingState } from '../components/common/LoadingState';
import { YouTubeDeck } from '../components/mixer/YouTubeDeck';
import { MixCard } from '../components/mixes/MixCard';
import { FavoriteButton } from '../components/tracks/FavoriteButton';
import { BpmTag, EnergyMeter, GenreChip, KeyChip, MoodChip } from '../components/tracks/TrackChips';
import { TrackFormDialog } from '../components/tracks/TrackFormDialog';
import { useNotify } from '../hooks/common/useNotify';
import { useDeleteMix } from '../hooks/mixes/useDeleteMix';
import { useDeleteTrack } from '../hooks/tracks/useDeleteTrack';
import { useGetTrack } from '../hooks/tracks/useGetTrack';
import { useGetTrackMatches } from '../hooks/tracks/useGetTrackMatches';
import { useGetTrackMixes } from '../hooks/tracks/useGetTrackMixes';
import { paths } from '../router/paths';
import type { Mix } from '../types/mix';
import { musicalName, RELATION_INFO, scoreVerdict } from '../utils/camelot';
import { formatDate } from '../utils/format';
import { thumbnailUrl } from '../utils/youtube';
import NotFoundPage from './NotFoundPage';

export default function TrackDetailsPage() {
  const params = useParams();
  const id = Number(params.id);
  const validId = Number.isInteger(id) && id > 0 ? id : null;

  const navigate = useNavigate();
  const notify = useNotify();
  const [editOpen, setEditOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deletingMix, setDeletingMix] = useState<Mix | null>(null);

  const track = useGetTrack(validId);
  const matches = useGetTrackMatches(validId, 6);
  const mixes = useGetTrackMixes(validId);
  const deleteTrack = useDeleteTrack();
  const deleteMix = useDeleteMix();

  // /tracks/abc или несъществуващо ID → 404 страница
  if (!validId || getErrorStatus(track.error) === 404) {
    return <NotFoundPage title="Песента не е намерена" message="Може да е била изтрита или адресът е грешен." />;
  }
  if (track.isPending) return <LoadingState label="Зареждане на песента…" />;
  if (track.isError) return <ErrorState error={track.error} onRetry={() => track.refetch()} />;

  const t = track.data;

  const handleDelete = () =>
    deleteTrack.mutate(t.id, {
      onSuccess: () => {
        notify(`„${t.title}“ е изтрита`);
        navigate(paths.library);
      },
      onError: (err) => notify(getErrorMessage(err), 'error'),
    });

  return (
    <div className="space-y-10">
      <Button component={Link} to={paths.library} startIcon={<ArrowBackRoundedIcon />} color="inherit" size="small">
        Към библиотеката
      </Button>

      {/* Плейър + информация */}
      <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <YouTubeDeck videoId={t.youtubeId} volume={80} />

        <div className="flex flex-col gap-4">
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-2xl font-bold leading-tight text-white sm:text-3xl">{t.title}</h1>
              <p className="mt-1 text-lg text-zinc-400">{t.artist}</p>
            </div>
            <FavoriteButton id={t.id} isFavorite={t.isFavorite} size="medium" />
          </div>

          <div className="flex flex-wrap gap-2">
            <GenreChip genre={t.genre} size="medium" />
            <MoodChip mood={t.mood} size="medium" />
          </div>

          <dl className="grid grid-cols-3 gap-3 rounded-2xl border border-line bg-panel p-4">
            <div>
              <dt className="text-xs uppercase tracking-wider text-zinc-500">Темпо</dt>
              <dd className="mt-1"><BpmTag bpm={t.bpm} /></dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-zinc-500">Ключ</dt>
              <dd className="mt-1 flex flex-col items-start gap-1">
                <KeyChip camelotKey={t.camelotKey} />
                <span className="text-xs text-zinc-400">{musicalName(t.camelotKey)}</span>
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-zinc-500">Енергия</dt>
              <dd className="mt-2"><EnergyMeter energy={t.energy} /></dd>
            </div>
          </dl>
          <p className="text-xs text-zinc-500">Добавена на {formatDate(t.createdAt)}</p>

          <div className="mt-auto flex flex-wrap gap-2">
            <Button component={Link} to={paths.mixer({ a: t.id })} variant="contained" startIcon={<AlbumRoundedIcon />}>
              Зареди в миксера
            </Button>
            <Button variant="outlined" color="inherit" startIcon={<EditRoundedIcon />} onClick={() => setEditOpen(true)}>
              Редактирай
            </Button>
            <Button variant="outlined" color="error" startIcon={<DeleteOutlineRoundedIcon />} onClick={() => setConfirmOpen(true)}>
              Изтрий
            </Button>
          </div>
        </div>
      </section>

      {/* Най-добри партньори */}
      <section>
        <h2 className="mb-1 font-display text-xl text-white">С какво да я миксираш</h2>
        <p className="mb-4 text-sm text-zinc-400">Подредени по хармоничен резултат (ключ, темпо, енергия).</p>
        {matches.isPending && <LoadingState compact label="Търся партньори…" />}
        {matches.isError && <ErrorState error={matches.error} onRetry={() => matches.refetch()} />}
        {matches.data && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {matches.data.map(({ track: m, compatibility }) => {
              const verdict = scoreVerdict(compatibility.total);
              return (
                <Card key={m.id}>
                  <CardActionArea component={Link} to={paths.mixer({ a: t.id, b: m.id })}>
                    <CardContent className="flex gap-3">
                      <img src={thumbnailUrl(m.youtubeId)} alt="" className="h-16 w-24 shrink-0 rounded-lg object-cover" />
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="truncate font-semibold text-white">{m.title}</div>
                        <div className="truncate text-xs text-zinc-400">{m.artist}</div>
                        <div className="flex items-center gap-2">
                          <KeyChip camelotKey={m.camelotKey} />
                          <span className="text-xs text-zinc-400">{RELATION_INFO[compatibility.relation].label}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <LinearProgress variant="determinate" value={compatibility.total} className="h-1.5 flex-1 rounded-full" sx={{ '& .MuiLinearProgress-bar': { backgroundColor: verdict.color } }} />
                          <span className="font-mono text-xs" style={{ color: verdict.color }}>{compatibility.total}</span>
                        </div>
                      </div>
                    </CardContent>
                  </CardActionArea>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Миксове с тази песен */}
      <section>
        <h2 className="mb-4 font-display text-xl text-white">Миксове с тази песен</h2>
        {mixes.isPending && <LoadingState compact />}
        {mixes.isError && <ErrorState error={mixes.error} onRetry={() => mixes.refetch()} />}
        {mixes.data?.length === 0 && (
          <EmptyState title="Още няма миксове" description="Избери партньор отгоре и запази първия микс." />
        )}
        {mixes.data && mixes.data.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {mixes.data.map((mix) => (
              <MixCard key={mix.id} mix={mix} onDelete={setDeletingMix} />
            ))}
          </div>
        )}
      </section>

      {editOpen && <TrackFormDialog track={t} onClose={() => setEditOpen(false)} />}

      <ConfirmDialog
        open={confirmOpen}
        title="Изтриване на песен"
        message={`Сигурен ли си, че искаш да изтриеш „${t.title}“? Миксовете с нея също ще изчезнат.`}
        loading={deleteTrack.isPending}
        onConfirm={handleDelete}
        onClose={() => setConfirmOpen(false)}
      />
      <ConfirmDialog
        open={Boolean(deletingMix)}
        title="Изтриване на микс"
        message={`Да изтрия ли микса „${deletingMix?.name}“?`}
        loading={deleteMix.isPending}
        onConfirm={() =>
          deletingMix &&
          deleteMix.mutate(deletingMix.id, {
            onSuccess: () => {
              notify('Миксът е изтрит');
              setDeletingMix(null);
            },
            onError: (err) => notify(getErrorMessage(err), 'error'),
          })
        }
        onClose={() => setDeletingMix(null)}
      />
    </div>
  );
}
