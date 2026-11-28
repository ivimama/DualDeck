// ════════════════════════════════════════════════════════════════
//  Пулт на един дек: избор на песен, плейър, транспорт, сила на звука,
//  лента за превъртане и „старт точка“ (cue).
// ════════════════════════════════════════════════════════════════
import Forward10RoundedIcon from '@mui/icons-material/Forward10Rounded';
import PauseRoundedIcon from '@mui/icons-material/PauseRounded';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import PushPinRoundedIcon from '@mui/icons-material/PushPinRounded';
import Replay10RoundedIcon from '@mui/icons-material/Replay10Rounded';
import SkipPreviousRoundedIcon from '@mui/icons-material/SkipPreviousRounded';
import VolumeUpRoundedIcon from '@mui/icons-material/VolumeUpRounded';
import { IconButton, Slider, Tooltip } from '@mui/material';
import { useState, type RefObject } from 'react';
import { Link } from 'react-router';
import { paths } from '../../router/paths';
import type { DeckSide, DeckState } from '../../types/deck';
import type { Track } from '../../types/track';
import { DECK_COLORS } from '../../utils/constants';
import { formatTime } from '../../utils/format';
import { BpmTag, KeyChip } from '../tracks/TrackChips';
import { DeckTrackPicker } from './DeckTrackPicker';
import { YouTubeDeck, type DeckStatus, type YouTubeDeckHandle } from './YouTubeDeck';

interface DeckPanelProps {
  side: DeckSide;
  deck: DeckState;
  onChange: (next: DeckState) => void;
  effectiveVolume: number;
  playerRef: RefObject<YouTubeDeckHandle | null>;
  libraryTracks: Track[];
  libraryLoading: boolean;
  onStatusChange?: (status: DeckStatus) => void;
}

const STATUS_LABEL: Record<DeckStatus, string> = {
  empty: 'празен',
  loading: 'зарежда',
  ready: 'готов',
  playing: 'свири',
  paused: 'пауза',
  buffering: 'буферира',
  ended: 'край',
  error: 'грешка',
};

export function DeckPanel({
  side,
  deck,
  onChange,
  effectiveVolume,
  playerRef,
  libraryTracks,
  libraryLoading,
  onStatusChange,
}: DeckPanelProps) {
  const color = DECK_COLORS[side];
  const [status, setStatus] = useState<DeckStatus>('empty');
  const [progress, setProgress] = useState({ current: 0, duration: 0 });
  const [scrub, setScrub] = useState<number | null>(null); // докато влачим лентата

  const handleStatus = (s: DeckStatus) => {
    setStatus(s);
    onStatusChange?.(s);
  };

  // Без видео декът е „празен“; с видео, но преди първия сигнал от плейъра – „зарежда“
  const shownStatus: DeckStatus = !deck.videoId ? 'empty' : status === 'empty' ? 'loading' : status;
  const isPlaying = shownStatus === 'playing' || shownStatus === 'buffering';
  const canControl = shownStatus !== 'empty' && shownStatus !== 'loading' && shownStatus !== 'error';
  const player = () => playerRef.current;

  return (
    <section
      className="flex flex-col gap-4 rounded-3xl border bg-panel/80 p-4 sm:p-5"
      style={{ borderColor: `${color}40`, boxShadow: `0 20px 60px -30px ${color}66` }}
      aria-label={`Дек ${side.toUpperCase()}`}
    >
      {/* Заглавие на дека */}
      <div className="flex items-center gap-3">
        <span
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl font-display text-lg font-bold text-ink"
          style={{ backgroundColor: color }}
        >
          {side.toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          {deck.track ? (
            <Link to={paths.track(deck.track.id)} className="block truncate font-semibold text-white hover:underline">
              {deck.track.title}
            </Link>
          ) : (
            <span className="block truncate font-semibold text-white">
              {deck.videoId ? 'YouTube видео (извън библиотеката)' : 'Празен дек'}
            </span>
          )}
          <span className="block truncate text-xs text-zinc-400">{deck.track?.artist ?? '—'}</span>
        </div>
        <span className="font-mono text-[11px] uppercase tracking-wider" style={{ color }}>
          ● {STATUS_LABEL[shownStatus]}
        </span>
      </div>

      <DeckTrackPicker
        tracks={libraryTracks}
        loading={libraryLoading}
        value={deck.track}
        onPickTrack={(t) => onChange({ ...deck, track: t, videoId: t.youtubeId, start: 0 })}
        onPickVideo={(id) => onChange({ ...deck, track: null, videoId: id, start: 0 })}
      />

      <YouTubeDeck
        ref={playerRef}
        videoId={deck.videoId}
        volume={effectiveVolume}
        startSeconds={deck.start}
        onStatusChange={handleStatus}
        onProgress={(current, duration) => setProgress({ current, duration })}
      />

      {/* Лента за превъртане */}
      <div>
        <Slider
          size="small"
          disabled={!canControl || progress.duration === 0}
          min={0}
          max={Math.max(progress.duration, 1)}
          value={scrub ?? progress.current}
          onChange={(_, v) => setScrub(v as number)}
          onChangeCommitted={(_, v) => {
            player()?.seekTo(v as number);
            setScrub(null);
          }}
          aria-label="Позиция в песента"
          sx={{ color }}
        />
        <div className="flex justify-between font-mono text-xs text-zinc-400">
          <span>{formatTime(scrub ?? progress.current)}</span>
          <span>старт: {formatTime(deck.start)}</span>
          <span>{formatTime(progress.duration)}</span>
        </div>
      </div>

      {/* Транспорт */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <Tooltip title="Към старт точката">
            <span>
              <IconButton disabled={!canControl} onClick={() => player()?.seekTo(deck.start)} aria-label="Към старт точката">
                <SkipPreviousRoundedIcon />
              </IconButton>
            </span>
          </Tooltip>
          <Tooltip title="-10 сек.">
            <span>
              <IconButton
                disabled={!canControl}
                onClick={() => player()?.seekTo((player()?.getCurrentTime() ?? 0) - 10)}
                aria-label="Назад 10 секунди"
              >
                <Replay10RoundedIcon />
              </IconButton>
            </span>
          </Tooltip>
          <IconButton
            disabled={!canControl}
            onClick={() => (isPlaying ? player()?.pause() : player()?.play())}
            aria-label={isPlaying ? 'Пауза' : 'Пусни'}
            className="mx-1 h-14 w-14 text-ink disabled:opacity-40"
            sx={{ backgroundColor: color, '&:hover': { backgroundColor: color, filter: 'brightness(1.1)' } }}
          >
            {isPlaying ? <PauseRoundedIcon fontSize="large" /> : <PlayArrowRoundedIcon fontSize="large" />}
          </IconButton>
          <Tooltip title="+10 сек.">
            <span>
              <IconButton
                disabled={!canControl}
                onClick={() => player()?.seekTo((player()?.getCurrentTime() ?? 0) + 10)}
                aria-label="Напред 10 секунди"
              >
                <Forward10RoundedIcon />
              </IconButton>
            </span>
          </Tooltip>
          <Tooltip title="Запомни текущата секунда като старт">
            <span>
              <IconButton
                disabled={!canControl}
                onClick={() => onChange({ ...deck, start: Math.floor(progress.current) })}
                aria-label="Задай старт точка"
              >
                <PushPinRoundedIcon />
              </IconButton>
            </span>
          </Tooltip>
        </div>

        {deck.track && (
          <div className="flex items-center gap-2">
            <BpmTag bpm={deck.track.bpm} />
            <KeyChip camelotKey={deck.track.camelotKey} />
          </div>
        )}
      </div>

      {/* Сила на звука */}
      <div className="flex items-center gap-3">
        <VolumeUpRoundedIcon fontSize="small" className="text-zinc-400" />
        <Slider
          size="small"
          min={0}
          max={100}
          value={deck.volume}
          onChange={(_, v) => onChange({ ...deck, volume: v as number })}
          aria-label={`Сила на звука дек ${side.toUpperCase()}`}
          sx={{ color }}
        />
        <Tooltip title="Реална сила след кросфейдъра">
          <span className="w-12 text-right font-mono text-xs tabular-nums text-zinc-300">{effectiveVolume}%</span>
        </Tooltip>
      </div>
    </section>
  );
}
