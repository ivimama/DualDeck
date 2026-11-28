// 404 – за несъществуващи адреси (path="*") и за несъществуващи песни/миксове.
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import LibraryMusicRoundedIcon from '@mui/icons-material/LibraryMusicRounded';
import { Button } from '@mui/material';
import { Link, useLocation } from 'react-router';
import { paths } from '../router/paths';

interface NotFoundPageProps {
  title?: string;
  message?: string;
}

export default function NotFoundPage({ title = 'Тази страница я няма в плейлиста', message }: NotFoundPageProps) {
  const { pathname } = useLocation();

  return (
    <div className="flex flex-col items-center py-12 text-center">
      <div className="relative mb-8 w-56" aria-hidden>
        <div className="vinyl w-full" style={{ ['--vinyl-label' as string]: '#3f3f46', ['--vinyl-glow' as string]: 'rgb(255 61 139 / .25)' }} />
        <span className="absolute inset-0 grid place-items-center font-display text-4xl font-bold text-white">404</span>
      </div>
      <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">{title}</h1>
      <p className="mt-3 max-w-md text-zinc-400">
        {message ?? (
          <>
            Адресът <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-sm">{pathname}</code> не съществува.
          </>
        )}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button component={Link} to={paths.home} variant="contained" startIcon={<HomeRoundedIcon />}>
          Начало
        </Button>
        <Button component={Link} to={paths.library} variant="outlined" color="inherit" startIcon={<LibraryMusicRoundedIcon />}>
          Библиотека
        </Button>
      </div>
    </div>
  );
}
