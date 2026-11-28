// ════════════════════════════════════════════════════════════════
//  Controllers: четат заявката (req), викат service, връщат отговор (res).
//  Express 5 сам хваща грешките от async функции и ги подава на
//  errorHandler-а – затова тук няма try/catch.
// ════════════════════════════════════════════════════════════════
import * as trackService from '../services/track.service.js';
import * as mixService from '../services/mix.service.js';
import { parseTrackQuery, validateTrack } from '../validators/track.validator.js';
import { parseId, toInt } from '../validators/helpers.js';
import { HttpError } from '../utils/HttpError.js';

function requireId(req) {
  const id = parseId(req.params.id);
  if (!id) throw new HttpError(400, 'Невалидно ID');
  return id;
}

// GET /api/tracks?q=&genre=&mood=&favorite=&sort=&order=
export async function list(req, res) {
  const filters = parseTrackQuery(req.query);
  res.json(await trackService.listTracks(filters));
}

// GET /api/tracks/:id
export async function getOne(req, res) {
  res.json(await trackService.getTrackById(requireId(req)));
}

// POST /api/tracks
export async function create(req, res) {
  const data = validateTrack(req.body);
  const track = await trackService.createTrack(data);
  res.status(201).json(track);
}

// PUT /api/tracks/:id
export async function update(req, res) {
  const id = requireId(req);
  const data = validateTrack(req.body);
  res.json(await trackService.updateTrack(id, data));
}

// PATCH /api/tracks/:id/favorite
export async function toggleFavorite(req, res) {
  res.json(await trackService.toggleFavorite(requireId(req)));
}

// DELETE /api/tracks/:id
export async function remove(req, res) {
  await trackService.deleteTrack(requireId(req));
  res.status(204).end();
}

// GET /api/tracks/:id/matches?limit=6
export async function matches(req, res) {
  const limit = Math.min(Math.max(toInt(req.query.limit) || 6, 1), 20);
  res.json(await trackService.getTrackMatches(requireId(req), limit));
}

// GET /api/tracks/:id/mixes
export async function mixes(req, res) {
  const trackId = requireId(req);
  await trackService.getTrackById(trackId); // 404, ако песента не съществува
  res.json(await mixService.listMixes({ trackId, sort: 'createdAt', order: 'desc' }));
}
