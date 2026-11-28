import { HttpError } from '../utils/HttpError.js';
import { inRange, isNonEmptyString, toInt } from './helpers.js';

/** Връща стойността като число или default, ако липсва. */
function intOr(value, fallback) {
  return value === undefined || value === null || value === '' ? fallback : toInt(value);
}

/** Проверява тялото на POST/PUT /api/mixes. */
export function validateMix(body = {}) {
  const errors = {};

  if (!isNonEmptyString(body.name, 120)) errors.name = 'Името е задължително (до 120 символа)';
  if (body.description && String(body.description).length > 1000) {
    errors.description = 'Описанието е до 1000 символа';
  }

  const trackAId = toInt(body.trackAId);
  const trackBId = toInt(body.trackBId);
  if (!(trackAId > 0)) errors.trackAId = 'Изберете песен за дек A';
  if (!(trackBId > 0)) errors.trackBId = 'Изберете песен за дек B';
  if (trackAId > 0 && trackAId === trackBId) errors.trackBId = 'Двата дека трябва да са с различни песни';

  const crossfader = intOr(body.crossfader, 50);
  const volumeA = intOr(body.volumeA, 100);
  const volumeB = intOr(body.volumeB, 100);
  const startA = intOr(body.startA, 0);
  const startB = intOr(body.startB, 0);
  const rating = body.rating === null || body.rating === undefined || body.rating === '' ? null : toInt(body.rating);

  if (!inRange(crossfader, 0, 100)) errors.crossfader = 'Кросфейдърът е между 0 и 100';
  if (!inRange(volumeA, 0, 100)) errors.volumeA = 'Силата на звука е между 0 и 100';
  if (!inRange(volumeB, 0, 100)) errors.volumeB = 'Силата на звука е между 0 и 100';
  if (!inRange(startA, 0, 36000)) errors.startA = 'Невалидна начална секунда';
  if (!inRange(startB, 0, 36000)) errors.startB = 'Невалидна начална секунда';
  if (rating !== null && !inRange(rating, 1, 5)) errors.rating = 'Оценката е от 1 до 5';

  if (Object.keys(errors).length > 0) {
    throw new HttpError(400, 'Невалидни данни за микс', errors);
  }

  return {
    name: body.name.trim(),
    description: body.description ? String(body.description).trim() : null,
    trackAId,
    trackBId,
    crossfader,
    volumeA,
    volumeB,
    startA,
    startB,
    rating,
  };
}

const MIX_SORTS = ['createdAt', 'name', 'rating', 'playCount', 'compatibility'];

/** Проверява query параметрите на GET /api/mixes. */
export function parseMixQuery(query = {}) {
  const minRating = toInt(query.minRating);
  return {
    q: typeof query.q === 'string' ? query.q.trim() : '',
    minRating: inRange(minRating, 1, 5) ? minRating : null,
    sort: MIX_SORTS.includes(query.sort) ? query.sort : 'createdAt',
    order: query.order === 'asc' ? 'asc' : 'desc',
  };
}
