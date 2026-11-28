// ════════════════════════════════════════════════════════════════
//  Маршрутизация (React Router)
//   /                → Начало (статистика)
//   /library         → Библиотека (търсене, филтри, сортиране, групиране)
//   /tracks/:id      → ДИНАМИЧНА страница за песен
//   /mixer           → Миксер за 2 песни (?a=1&b=2 зарежда песни)
//   /mixer/:mixId    → ДИНАМИЧНА – отваря запазен микс
//   /mixes           → Запазени миксове
//   /match           → Mashup рулетка + колелото на Camelot
//   *                → 404
// ════════════════════════════════════════════════════════════════
import { Route, Routes, useParams, useSearchParams } from 'react-router';
import { Layout } from '../components/layout/Layout';
import HomePage from '../pages/HomePage';
import LibraryPage from '../pages/LibraryPage';
import MatchPage from '../pages/MatchPage';
import MixerPage from '../pages/MixerPage';
import MixesPage from '../pages/MixesPage';
import NotFoundPage from '../pages/NotFoundPage';
import TrackDetailsPage from '../pages/TrackDetailsPage';

/**
 * /mixer и /mixer/:mixId рендерират един и същ компонент.
 * С key караме React да създаде НОВ миксер при смяна на микса/песните,
 * вместо да пази старото състояние.
 */
function MixerRoute() {
  const { mixId } = useParams();
  const [searchParams] = useSearchParams();
  const key = `${mixId ?? 'new'}-${searchParams.get('a') ?? ''}-${searchParams.get('b') ?? ''}`;
  return <MixerPage key={key} />;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="library" element={<LibraryPage />} />
        <Route path="tracks/:id" element={<TrackDetailsPage />} />
        <Route path="mixer" element={<MixerRoute />} />
        <Route path="mixer/:mixId" element={<MixerRoute />} />
        <Route path="mixes" element={<MixesPage />} />
        <Route path="match" element={<MatchPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
