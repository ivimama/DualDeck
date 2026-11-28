// Централизирана обработка на грешки.
// Всяка грешка (HttpError, грешка от PostgreSQL или неочаквана)
// се превръща в JSON: { message, details? }.
// Фронтендът показва "message" на потребителя.
import { HttpError } from '../utils/HttpError.js';

// Кодове на грешки от PostgreSQL → разбираеми съобщения
const PG_ERRORS = {
  23505: { status: 409, message: 'Този запис вече съществува (напр. песента вече е в библиотеката).' },
  23503: { status: 400, message: 'Свързаният запис не съществува (напр. несъществуваща песен).' },
  23514: { status: 400, message: 'Стойност извън позволения диапазон.' },
  '22P02': { status: 400, message: 'Невалиден формат на данните.' },
};

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message, details: err.details });
  }

  // Невалиден JSON в тялото на заявката
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Невалиден JSON в тялото на заявката' });
  }

  const pg = PG_ERRORS[err.code];
  if (pg) {
    return res.status(pg.status).json({ message: pg.message });
  }

  if (err.code === 'ECONNREFUSED' || err.code === '28P01' || err.code === '3D000') {
    console.error('База данни:', err.message);
    return res.status(503).json({ message: 'Няма връзка с базата данни. Провери настройките в server/.env.' });
  }

  console.error(err);
  res.status(500).json({ message: 'Вътрешна грешка на сървъра' });
}
