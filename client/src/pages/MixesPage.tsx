// Запазени миксове: търсене, филтър по оценка, сортиране (вкл. по хармоничен резултат), изтриване.
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import QueueMusicRoundedIcon from '@mui/icons-material/QueueMusicRounded';
import { Button, LinearProgress } from '@mui/material';
import { useState } from 'react';
import { Link } from 'react-router';
import { getErrorMessage } from '../api/getErrorMessage';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { CardsSkeleton } from '../components/common/LoadingState';
import { PageHeader } from '../components/common/PageHeader';
import { MixCard } from '../components/mixes/MixCard';
import { MixFilters } from '../components/mixes/MixFilters';
import { useNotify } from '../hooks/common/useNotify';
import { useDebounce } from '../hooks/common/useDebounce';
import { useDeleteMix } from '../hooks/mixes/useDeleteMix';
import { useGetMixes } from '../hooks/mixes/useGetMixes';
import { paths } from '../router/paths';
import type { Mix, MixFilters as Filters } from '../types/mix';

const DEFAULT_FILTERS: Filters = { q: '', minRating: '', sort: 'createdAt', order: 'desc' };

export default function MixesPage() {
  const notify = useNotify();
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [deleting, setDeleting] = useState<Mix | null>(null);

  const debouncedQ = useDebounce(filters.q);
  const mixes = useGetMixes({ ...filters, q: debouncedQ });
  const deleteMix = useDeleteMix();
  const hasFilters = JSON.stringify(filters) !== JSON.stringify(DEFAULT_FILTERS);

  const confirmDelete = () => {
    if (!deleting) return;
    deleteMix.mutate(deleting.id, {
      onSuccess: () => {
        notify(`Миксът „${deleting.name}“ е изтрит`);
        setDeleting(null);
      },
      onError: (err) => notify(getErrorMessage(err), 'error'),
    });
  };

  return (
    <>
      <PageHeader
        eyebrow="Миксове"
        title="Запазени миксове"
        subtitle="Всеки микс пази двете песни, кросфейдъра, силата на звука и старт точките."
        actions={
          <Button component={Link} to={paths.mixer()} variant="contained" startIcon={<AddRoundedIcon />}>
            Нов микс
          </Button>
        }
      />

      <div className="space-y-4">
        <MixFilters value={filters} onChange={setFilters} />
        <div className="h-1">{mixes.isFetching && !mixes.isPending && <LinearProgress color="secondary" />}</div>

        {mixes.isPending && <CardsSkeleton count={3} />}
        {mixes.isError && <ErrorState error={mixes.error} title="Миксовете не се заредиха" onRetry={() => mixes.refetch()} />}

        {mixes.data?.length === 0 && (
          <EmptyState
            icon={<QueueMusicRoundedIcon fontSize="inherit" />}
            title={hasFilters ? 'Няма миксове по тези критерии' : 'Още нямаш миксове'}
            description={hasFilters ? 'Промени търсенето или оценката.' : 'Отвори миксера, зареди две песни и натисни „Запази“.'}
            action={
              hasFilters ? (
                <Button onClick={() => setFilters(DEFAULT_FILTERS)}>Изчисти филтрите</Button>
              ) : (
                <Button component={Link} to={paths.mixer()} variant="contained">Към миксера</Button>
              )
            }
          />
        )}

        {mixes.data && mixes.data.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {mixes.data.map((mix) => (
              <MixCard key={mix.id} mix={mix} onDelete={setDeleting} />
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Изтриване на микс"
        message={`Да изтрия ли микса „${deleting?.name}“? Песните остават в библиотеката.`}
        loading={deleteMix.isPending}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}
