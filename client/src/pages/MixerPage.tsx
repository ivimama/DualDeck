// ════════════════════════════════════════════════════════════════
//  МИКСЕР – две YouTube песни едновременно.
//   /mixer               → празен миксер
//   /mixer?a=1&b=2       → зарежда песни 1 и 2 от библиотеката
//   /mixer/:mixId        → ДИНАМИЧНА – отваря запазен микс
//
//  Състоянието (кой дек какво свири, сила, кросфейдър) живее тук,
//  а самите плейъри се управляват през refs (playerA, playerB).
// ════════════════════════════════════════════════════════════════
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';
import SwapHorizRoundedIcon from '@mui/icons-material/SwapHorizRounded';
import { Alert, Button } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'react-router';
import { getErrorMessage, getErrorStatus } from '../api/getErrorMessage';
import { ErrorState } from '../components/common/ErrorState';
import { LoadingState } from '../components/common/LoadingState';
import { PageHeader } from '../components/common/PageHeader';
import { CompatibilityPanel } from '../components/mixer/CompatibilityPanel';
import { Crossfader } from '../components/mixer/Crossfader';
import { DeckPanel } from '../components/mixer/DeckPanel';
import { MasterControls } from '../components/mixer/MasterControls';
import { SaveMixDialog, type SaveMixValues } from '../components/mixer/SaveMixDialog';
import type { YouTubeDeckHandle } from '../components/mixer/YouTubeDeck';
import { useNotify } from '../hooks/common/useNotify';
import { useCreateMix } from '../hooks/mixes/useCreateMix';
import { useGetMix } from '../hooks/mixes/useGetMix';
import { useRegisterMixPlay } from '../hooks/mixes/useRegisterMixPlay';
import { useUpdateMix } from '../hooks/mixes/useUpdateMix';
import { useGetTrack } from '../hooks/tracks/useGetTrack';
import { useGetTracks } from '../hooks/tracks/useGetTracks';
import { EMPTY_DECK, type DeckState } from '../types/deck';
import type { Mix, MixInput } from '../types/mix';
import { effectiveVolumes } from '../utils/crossfader';
import NotFoundPage from './NotFoundPage';

const toPositiveInt = (value: string | null | undefined) => {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : null;
};

export default function MixerPage() {
  const { mixId: mixIdParam } = useParams();
  const [searchParams] = useSearchParams();
  const mixId = toPositiveInt(mixIdParam);
  const paramA = mixId ? null : toPositiveInt(searchParams.get('a'));
  const paramB = mixId ? null : toPositiveInt(searchParams.get('b'));

  const notify = useNotify();

  // ── Данни ────────────────────────────────────────────────────
  const library = useGetTracks({ sort: 'title', order: 'asc' });
  const mixQuery = useGetMix(mixId);
  const trackAQuery = useGetTrack(paramA);
  const trackBQuery = useGetTrack(paramB);
  const createMix = useCreateMix();
  const updateMix = useUpdateMix();
  const registerPlay = useRegisterMixPlay();

  // ── Състояние на миксера ─────────────────────────────────────
  const [deckA, setDeckA] = useState<DeckState>(EMPTY_DECK);
  const [deckB, setDeckB] = useState<DeckState>(EMPTY_DECK);
  const [crossfader, setCrossfader] = useState(50);
  const [savedMix, setSavedMix] = useState<Pick<Mix, 'id' | 'name' | 'description' | 'rating'> | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);

  const playerA = useRef<YouTubeDeckHandle>(null);
  const playerB = useRef<YouTubeDeckHandle>(null);
  const playRegistered = useRef(false);

  // Зареждане на запазен микс – само веднъж, когато данните пристигнат
  const mixLoaded = useRef(false);
  useEffect(() => {
    const mix = mixQuery.data;
    if (!mix || mixLoaded.current) return;
    mixLoaded.current = true;
    setDeckA({ track: mix.trackA, videoId: mix.trackA.youtubeId, start: mix.startA, volume: mix.volumeA });
    setDeckB({ track: mix.trackB, videoId: mix.trackB.youtubeId, start: mix.startB, volume: mix.volumeB });
    setCrossfader(mix.crossfader);
    setSavedMix({ id: mix.id, name: mix.name, description: mix.description, rating: mix.rating });
  }, [mixQuery.data]);

  // Зареждане от ?a= и ?b=
  const aLoaded = useRef(false);
  useEffect(() => {
    const t = trackAQuery.data;
    if (!t || aLoaded.current) return;
    aLoaded.current = true;
    setDeckA((d) => ({ ...d, track: t, videoId: t.youtubeId, start: 0 }));
  }, [trackAQuery.data]);

  const bLoaded = useRef(false);
  useEffect(() => {
    const t = trackBQuery.data;
    if (!t || bLoaded.current) return;
    bLoaded.current = true;
    setDeckB((d) => ({ ...d, track: t, videoId: t.youtubeId, start: 0 }));
  }, [trackBQuery.data]);

  // ── Състояния на заявката за микс ───────────────────────────
  if ((mixIdParam && !mixId) || getErrorStatus(mixQuery.error) === 404) {
    return <NotFoundPage title="Миксът не е намерен" message="Може да е изтрит. Виж всички запазени миксове." />;
  }
  if (mixId && mixQuery.isPending) return <LoadingState label="Зареждане на микса…" />;
  if (mixId && mixQuery.isError) return <ErrorState error={mixQuery.error} onRetry={() => mixQuery.refetch()} />;

  // ── Изчисления ───────────────────────────────────────────────
  const volumes = effectiveVolumes(crossfader, deckA.volume, deckB.volume);
  const anyLoaded = Boolean(deckA.videoId || deckB.videoId);
  const canSave = Boolean(deckA.track && deckB.track && deckA.track.id !== deckB.track.id);

  // ── Действия ─────────────────────────────────────────────────
  const playBoth = () => {
    playerA.current?.play();
    playerB.current?.play();
    if (savedMix && !playRegistered.current) {
      playRegistered.current = true;
      registerPlay.mutate(savedMix.id);
    }
  };

  const pauseBoth = () => {
    playerA.current?.pause();
    playerB.current?.pause();
  };

  const syncStart = () => {
    playerA.current?.seekTo(deckA.start);
    playerB.current?.seekTo(deckB.start);
    playBoth();
  };

  const swapDecks = () => {
    setDeckA(deckB);
    setDeckB(deckA);
    setCrossfader(100 - crossfader);
  };

  const resetMixer = () => {
    pauseBoth();
    setDeckA(EMPTY_DECK);
    setDeckB(EMPTY_DECK);
    setCrossfader(50);
    setSavedMix(null);
  };

  const handleSave = (values: SaveMixValues) => {
    if (!deckA.track || !deckB.track) return;
    const input: MixInput = {
      ...values,
      trackAId: deckA.track.id,
      trackBId: deckB.track.id,
      crossfader,
      volumeA: deckA.volume,
      volumeB: deckB.volume,
      startA: deckA.start,
      startB: deckB.start,
    };
    const options = {
      onSuccess: (mix: Mix) => {
        setSavedMix({ id: mix.id, name: mix.name, description: mix.description, rating: mix.rating });
        setSaveOpen(false);
        notify(savedMix ? 'Миксът е обновен' : `Миксът „${mix.name}“ е запазен`);
      },
    };
    if (savedMix) updateMix.mutate({ id: savedMix.id, input }, options);
    else createMix.mutate(input, options);
  };

  const libraryTracks = library.data ?? [];

  return (
    <>
      <PageHeader
        eyebrow={savedMix ? 'Запазен микс' : 'Миксер'}
        title={savedMix?.name ?? 'Две песни едновременно'}
        subtitle={
          savedMix?.description ||
          'Избери песен за всеки дек, натисни „Пусни двете“ и смесвай с кросфейдъра.'
        }
        actions={
          <>
            <Button variant="outlined" color="inherit" startIcon={<SwapHorizRoundedIcon />} onClick={swapDecks} disabled={!anyLoaded}>
              Размени
            </Button>
            <Button variant="outlined" color="inherit" startIcon={<RestartAltRoundedIcon />} onClick={resetMixer} disabled={!anyLoaded}>
              Изчисти
            </Button>
          </>
        }
      />

      {library.isError && (
        <Alert severity="warning" className="mb-4">
          Библиотеката не се зареди ({getErrorMessage(library.error)}). Можеш да ползваш директни YouTube линкове.
        </Alert>
      )}
      {(trackAQuery.isError || trackBQuery.isError) && (
        <Alert severity="warning" className="mb-4">
          Някоя от песните в адреса не беше намерена: {getErrorMessage(trackAQuery.error ?? trackBQuery.error)}
        </Alert>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <DeckPanel
          side="a"
          deck={deckA}
          onChange={setDeckA}
          effectiveVolume={volumes.a}
          playerRef={playerA}
          libraryTracks={libraryTracks}
          libraryLoading={library.isPending}
        />
        <DeckPanel
          side="b"
          deck={deckB}
          onChange={setDeckB}
          effectiveVolume={volumes.b}
          playerRef={playerB}
          libraryTracks={libraryTracks}
          libraryLoading={library.isPending}
        />
      </div>

      <section className="mt-4 space-y-5 rounded-3xl border border-line bg-panel/80 p-4 sm:p-6" aria-label="Мастер пулт">
        <Crossfader value={crossfader} onChange={setCrossfader} volumes={volumes} />
        <MasterControls
          canPlay={anyLoaded}
          canSave={canSave}
          saveHint={canSave ? 'Запази песните и настройките' : 'Зареди две различни песни от библиотеката, за да запазиш микс'}
          onPlayBoth={playBoth}
          onPauseBoth={pauseBoth}
          onSyncStart={syncStart}
          onSave={() => {
            createMix.reset(); // чистим стара грешка от предишен опит
            updateMix.reset();
            setSaveOpen(true);
          }}
        />
      </section>

      <section className="mt-4 rounded-3xl border border-line bg-panel/80 p-4 sm:p-6">
        <h2 className="mb-4 font-display text-lg text-white">Хармоничен мач</h2>
        <CompatibilityPanel trackAId={deckA.track?.id} trackBId={deckB.track?.id} />
      </section>

      <Alert severity="info" variant="outlined" className="mt-4">
        Браузърите пускат звук само след клик от потребителя. На iPhone/iPad Safari понякога позволява само едно видео
        със звук наведнъж – там миксерът работи най-добре на компютър.
      </Alert>

      {saveOpen && (
        <SaveMixDialog
          isUpdate={Boolean(savedMix)}
          initial={{
            name: savedMix?.name ?? `${deckA.track?.title ?? 'A'} × ${deckB.track?.title ?? 'B'}`,
            description: savedMix?.description ?? '',
            rating: savedMix?.rating ?? null,
          }}
          saving={createMix.isPending || updateMix.isPending}
          error={createMix.error ?? updateMix.error}
          onSubmit={handleSave}
          onClose={() => setSaveOpen(false)}
        />
      )}
    </>
  );
}
