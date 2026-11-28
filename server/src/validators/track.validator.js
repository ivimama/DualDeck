import { HttpError } from '../utils/HttpError.js';
import { GENRES, MOODS } from '../utils/constants.js';
import { isValidCamelotKey } from '../utils/camelot.js';
import { extractYouTubeId } from '../utils/youtube.js';
import { inRange, isNonEmptyString, toInt } from './helpers.js';

/**
 * Проверява тялото на POST/PUT /api/tracks.
 * Връща „изчистен“ обект или хвърля HttpError 400 с грешки по полета.
 */
export function validateTrack(body = {}) {
  const errors = {};

  if (!isNonEmptyString(body.title, 200)) errors.title = 'Заглавието е задължително (до 200 символа)';
  if (!isNonEmptyString(body.artist, 200)) errors.artist = 'Изпълнителят е задължителен (до 200 символа)';

  // Приемаме или youtubeId, или пълен линк в полето youtube
  const youtubeId = extractYouTubeId(body.youtubeId ?? body.youtube);
  if (!youtubeId) errors.youtube = 'Невалиден YouTube линк или ID';

  if (!GENRES.includes(body.genre)) errors.genre = `Жанрът трябва да е един от: ${GENRES.join(', ')}`;
  if (!MOODS.includes(body.mood)) errors.mood = `Настроението трябва да е едно от: ${MOODS.join(', ')}`;

  const bpm = toInt(body.bpm);
  if (!inRange(bpm, 40, 250)) errors.bpm = 'BPM трябва да е цяло число между 40 и 250';

  if (!isValidCamelotKey(body.camelotKey)) errors.camelotKey = 'Ключът трябва да е във формат 1A–12B';

  const energy = toInt(body.energy ?? 5);
  if (!inRange(energy, 1, 10)) errors.energy = 'Енергията трябва да е между 1 и 10';

  if (Object.keys(errors).length > 0) {
    throw new HttpError(400, 'Невалидни данни за песен', errors);
  }

  return {
    title: body.title.trim(),
    artist: body.artist.trim(),
    youtubeId,
    genre: body.genre,
    mood: body.mood,
    bpm,
    camelotKey: body.camelotKey,
    energy,
    isFavorite: Boolean(body.isFavorite),
  };
}

const TRACK_SORTS = ['title', 'artist', 'bpm', 'energy', 'createdAt'];

/** Проверява query параметрите на GET /api/tracks. */
export function parseTrackQuery(query = {}) {
  return {
    q: typeof query.q === 'string' ? query.q.trim() : '',
    genre: GENRES.includes(query.genre) ? query.genre : null,
    mood: MOODS.includes(query.mood) ? query.mood : null,
    favorite: query.favorite === 'true',
    sort: TRACK_SORTS.includes(query.sort) ? query.sort : 'createdAt',
    order: query.order === 'asc' ? 'asc' : 'desc',
  };
}
