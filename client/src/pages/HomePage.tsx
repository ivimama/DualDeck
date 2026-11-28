// Начална страница: hero + статистика от GET /api/stats (групиране по жанр и настроение).
import AlbumRoundedIcon from '@mui/icons-material/AlbumRounded';
import CasinoRoundedIcon from '@mui/icons-material/CasinoRounded';
import HeadphonesRoundedIcon from '@mui/icons-material/HeadphonesRounded';
import LibraryMusicRoundedIcon from '@mui/icons-material/LibraryMusicRounded';
import QueueMusicRoundedIcon from '@mui/icons-material/QueueMusicRounded';
import SpeedRoundedIcon from '@mui/icons-material/SpeedRounded';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import { Button, Card, CardContent, List, ListItemButton, ListItemText, Rating } from '@mui/material';
import { Link } from 'react-router';
import { ErrorState } from '../components/common/ErrorState';
import { LoadingState } from '../components/common/LoadingState';
import { DistributionBars } from '../components/stats/DistributionBars';
import { StatCard } from '../components/stats/StatCard';
import { useGetStats } from '../hooks/stats/useGetStats';
import { paths } from '../router/paths';
import { DECK_COLORS, genreColor, genreLabel, moodEmoji, moodLabel } from '../utils/constants';

function Hero() {
  return (
    <section className="relative mb-10 grid items-center gap-8 overflow-hidden rounded-[2rem] border border-line bg-panel/60 p-6 sm:p-10 lg:grid-cols-[1.2fr_1fr]">
      <div className="relative z-10">
        <p className="mb-3 font-sans text-xs font-semibold uppercase tracking-[0.25em] text-deck-b">2 дека · 1 кросфейдър</p>
        <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight text-white sm:text-6xl">
          Две песни.
          <br />
          <span className="bg-gradient-to-r from-deck-a to-deck-b bg-clip-text text-transparent">Един микс.</span>
        </h1>
        <p className="mt-4 max-w-lg text-lg text-zinc-400">
          Пусни две YouTube песни едновременно, смеси ги с кросфейдъра и остави колелото на Camelot да ти каже дали
          звучат добре заедно.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button component={Link} to={paths.mixer()} variant="contained" size="large" startIcon={<AlbumRoundedIcon />}>
            Отвори миксера
          </Button>
          <Button component={Link} to={paths.match} variant="outlined" size="large" color="secondary" startIcon={<CasinoRoundedIcon />}>
            Mashup рулетка
          </Button>
        </div>
      </div>

      {/* Две въртящи се плочи */}
      <div className="relative mx-auto flex w-full max-w-sm items-center justify-center" aria-hidden>
        <div className="vinyl w-3/5 animate-spin-slow" />
        <div
          className="vinyl -ml-[22%] w-3/5 animate-spin-slow mix-blend-screen"
          style={{ ['--vinyl-label' as string]: DECK_COLORS.b, ['--vinyl-glow' as string]: 'rgb(34 211 238 / .45)', animationDirection: 'reverse' }}
        />
      </div>
    </section>
  );
}

export default function HomePage() {
  const stats = useGetStats();

  return (
    <>
      <Hero />

      {stats.isPending && <LoadingState label="Зареждане на статистиката…" />}
      {stats.isError && <ErrorState error={stats.error} title="Статистиката не се зареди" onRetry={() => stats.refetch()} />}

      {stats.data && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
            <StatCard label="Песни" value={stats.data.totalTracks} icon={<LibraryMusicRoundedIcon />} accent={DECK_COLORS.a} />
            <StatCard label="Любими" value={stats.data.favoriteTracks} icon={<StarRoundedIcon />} accent="#fbbf24" />
            <StatCard label="Миксове" value={stats.data.totalMixes} icon={<QueueMusicRoundedIcon />} accent={DECK_COLORS.b} />
            <StatCard label="Пускания" value={stats.data.totalPlays} icon={<HeadphonesRoundedIcon />} accent="#a78bfa" />
            <StatCard label="Среден BPM" value={stats.data.avgBpm} icon={<SpeedRoundedIcon />} accent="#4ade80" />
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <Card>
              <CardContent>
                <DistributionBars
                  title="Песни по жанр"
                  items={stats.data.byGenre.map((g) => ({
                    key: g.genre,
                    label: genreLabel(g.genre),
                    count: g.count,
                    color: genreColor(g.genre),
                    extra: `ср. ${g.avgBpm} BPM`,
                  }))}
                />
              </CardContent>
            </Card>
            <Card>
              <CardContent>
                <DistributionBars
                  title="Песни по настроение"
                  items={stats.data.byMood.map((m) => ({
                    key: m.mood,
                    label: `${moodEmoji(m.mood)} ${moodLabel(m.mood)}`,
                    count: m.count,
                    color: DECK_COLORS.b,
                  }))}
                />
              </CardContent>
            </Card>
            <Card>
              <CardContent>
                <h3 className="mb-2 font-display text-base text-white">Най-пускани миксове</h3>
                {stats.data.topMixes.length === 0 ? (
                  <p className="text-sm text-zinc-400">Още няма запазени миксове.</p>
                ) : (
                  <List dense disablePadding>
                    {stats.data.topMixes.map((m, i) => (
                      <ListItemButton key={m.id} component={Link} to={paths.mix(m.id)} className="gap-3 rounded-lg">
                        <span className="w-5 font-serif text-sm text-zinc-500">{i + 1}</span>
                        <ListItemText
                          primary={m.name}
                          secondary={`${m.trackATitle} × ${m.trackBTitle}`}
                          slotProps={{ secondary: { className: 'truncate' } }}
                        />
                        <div className="flex flex-col items-end">
                          <Rating value={m.rating} readOnly size="small" />
                          <span className="font-serif text-xs text-zinc-400">{m.playCount} пуск.</span>
                        </div>
                      </ListItemButton>
                    ))}
                  </List>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </>
  );
}
