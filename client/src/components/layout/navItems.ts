import AlbumRoundedIcon from '@mui/icons-material/AlbumRounded';
import CasinoRoundedIcon from '@mui/icons-material/CasinoRounded';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import LibraryMusicRoundedIcon from '@mui/icons-material/LibraryMusicRounded';
import QueueMusicRoundedIcon from '@mui/icons-material/QueueMusicRounded';
import { paths } from '../../router/paths';

export const NAV_ITEMS = [
  { to: paths.home, label: 'Начало', icon: HomeRoundedIcon, end: true },
  { to: paths.library, label: 'Библиотека', icon: LibraryMusicRoundedIcon, end: false },
  { to: paths.mixer(), label: 'Миксер', icon: AlbumRoundedIcon, end: false },
  { to: paths.mixes, label: 'Миксове', icon: QueueMusicRoundedIcon, end: false },
  { to: paths.match, label: 'Рулетка', icon: CasinoRoundedIcon, end: false },
];
