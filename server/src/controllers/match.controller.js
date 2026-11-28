import * as matchService from '../services/match.service.js';
import { parseId, toInt } from '../validators/helpers.js';
import { GENRES } from '../utils/constants.js';
import { HttpError } from '../utils/HttpError.js';

// GET /api/match/compare?a=1&b=2
export async function compare(req, res) {
  const a = parseId(req.query.a);
  const b = parseId(req.query.b);
  if (!a || !b) throw new HttpError(400, 'Подайте две валидни ID-та: ?a=1&b=2');
  if (a === b) throw new HttpError(400, 'Изберете две различни песни');
  res.json(await matchService.compare(a, b));
}

// GET /api/match/random?genre=edm&minScore=70
export async function random(req, res) {
  const genre = GENRES.includes(req.query.genre) ? req.query.genre : null;
  const minScore = Math.min(Math.max(toInt(req.query.minScore) || 0, 0), 100);
  res.json(await matchService.randomMatch({ genre, minScore }));
}
