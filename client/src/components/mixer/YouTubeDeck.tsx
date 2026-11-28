// ════════════════════════════════════════════════════════════════
//  Един YouTube плейър („дек“), управляван от React.
//
//  Как работи:
//   1. useYouTubeIframeApi() зарежда скрипта на YouTube (веднъж).
//   2. Създаваме new YT.Player(...) в празен <div>, който React не пипа.
//   3. Родителят управлява плейъра през ref: play(), pause(), seekTo()...
//   4. Силата на звука идва като prop → при промяна викаме setVolume().
//  Два такива компонента един до друг = две песни едновременно.
// ════════════════════════════════════════════════════════════════
import MusicNoteRoundedIcon from '@mui/icons-material/MusicNoteRounded';
import { Alert, CircularProgress } from '@mui/material';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { useYouTubeIframeApi } from '../../hooks/youtube/useYouTubeIframeApi';
import { describeYouTubeError } from '../../utils/youtube';

export type DeckStatus = 'empty' | 'loading' | 'ready' | 'playing' | 'paused' | 'buffering' | 'ended' | 'error';

/** Методите, които родителят може да вика през ref */
export interface YouTubeDeckHandle {
  play: () => void;
  pause: () => void;
  seekTo: (seconds: number) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
}

interface YouTubeDeckProps {
  videoId: string | null;
  /** 0–100 – вече изчислена спрямо кросфейдъра */
  volume: number;
  startSeconds?: number;
  onStatusChange?: (status: DeckStatus) => void;
  onProgress?: (current: number, duration: number) => void;
}

// Числата, които YouTube връща в onStateChange
const YT_STATE: Record<number, DeckStatus> = {
  [-1]: 'ready', // unstarted
  0: 'ended',
  1: 'playing',
  2: 'paused',
  3: 'buffering',
  5: 'ready', // cued
};

export const YouTubeDeck = forwardRef<YouTubeDeckHandle, YouTubeDeckProps>(function YouTubeDeck(
  { videoId, volume, startSeconds = 0, onStatusChange, onProgress },
  ref,
) {
  const { ready: apiReady, error: apiError } = useYouTubeIframeApi();
  const hostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YT.Player | null>(null);
  const loadedIdRef = useRef<string | null>(null);
  const [playerReady, setPlayerReady] = useState(false);
  const [playerError, setPlayerError] = useState<string | null>(null);

  // Последните стойности в refs – плейърът ги чете от своите callbacks
  const latest = useRef({ videoId, volume, startSeconds, onStatusChange, onProgress });
  useEffect(() => {
    latest.current = { videoId, volume, startSeconds, onStatusChange, onProgress };
  });

  const hasVideo = Boolean(videoId);

  // Ако скриптът на YouTube не се зареди – казваме на родителя, че декът е в грешка
  useEffect(() => {
    if (apiError) latest.current.onStatusChange?.('error');
  }, [apiError]);

  // 1) Създаване / унищожаване на плейъра
  useEffect(() => {
    const host = hostRef.current;
    const YTApi = window.YT;
    if (!apiReady || !hasVideo || !host || !YTApi) return;

    const mount = document.createElement('div'); // YouTube ще замени този div с <iframe>
    host.appendChild(mount);
    const initialId = latest.current.videoId!;
    loadedIdRef.current = initialId;
    latest.current.onStatusChange?.('loading');

    const player = new YTApi.Player(mount, {
      videoId: initialId,
      width: '100%',
      height: '100%',
      playerVars: { playsinline: 1, rel: 0, start: latest.current.startSeconds },
      events: {
        onReady: (e) => {
          e.target.setVolume(latest.current.volume);
          setPlayerReady(true);
          latest.current.onStatusChange?.('ready');
        },
        onStateChange: (e) => {
          const status = YT_STATE[e.data];
          if (status) latest.current.onStatusChange?.(status);
        },
        onError: (e) => {
          setPlayerError(describeYouTubeError(e.data));
          latest.current.onStatusChange?.('error');
        },
      },
    });
    playerRef.current = player;

    return () => {
      playerRef.current = null;
      setPlayerReady(false);
      try {
        player.destroy();
      } catch {
        /* плейърът вече е премахнат */
      }
      host.replaceChildren();
    };
  }, [apiReady, hasVideo]);

  // 2) Смяна на песента без пресъздаване на плейъра
  useEffect(() => {
    const player = playerRef.current;
    if (!player || !playerReady || !videoId || loadedIdRef.current === videoId) return;
    loadedIdRef.current = videoId;
    setPlayerError(null);
    player.cueVideoById({ videoId, startSeconds: latest.current.startSeconds });
  }, [videoId, playerReady]);

  // 3) Сила на звука
  useEffect(() => {
    if (playerReady) playerRef.current?.setVolume(volume);
  }, [volume, playerReady]);

  // 4) Прогрес (текущо време) – на всеки 500 ms
  useEffect(() => {
    if (!playerReady) return;
    const timer = setInterval(() => {
      const p = playerRef.current;
      if (p && typeof p.getCurrentTime === 'function') {
        latest.current.onProgress?.(p.getCurrentTime(), p.getDuration());
      }
    }, 500);
    return () => clearInterval(timer);
  }, [playerReady]);

  // 5) Методи за родителя
  useImperativeHandle(
    ref,
    () => ({
      play: () => playerRef.current?.playVideo(),
      pause: () => playerRef.current?.pauseVideo(),
      seekTo: (seconds) => playerRef.current?.seekTo(Math.max(0, seconds), true),
      getCurrentTime: () => playerRef.current?.getCurrentTime() ?? 0,
      getDuration: () => playerRef.current?.getDuration() ?? 0,
    }),
    [],
  );

  const error = apiError ?? playerError;

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black ring-1 ring-white/10">
      <div ref={hostRef} className="absolute inset-0 [&>iframe]:h-full [&>iframe]:w-full" />

      {!videoId && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-zinc-500">
          <MusicNoteRoundedIcon fontSize="large" />
          <span className="text-sm">Избери песен за този дек</span>
        </div>
      )}

      {videoId && !playerReady && !error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/70 text-zinc-300">
          <CircularProgress size={28} />
          <span className="text-sm">Зареждане на плейъра…</span>
        </div>
      )}

      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80 p-4">
          <Alert severity="error" variant="outlined">
            {error}
          </Alert>
        </div>
      )}
    </div>
  );
});
