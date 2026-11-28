import * as mixService from '../services/mix.service.js';
import { parseMixQuery, validateMix } from '../validators/mix.validator.js';
import { parseId } from '../validators/helpers.js';
import { HttpError } from '../utils/HttpError.js';

function requireId(req) {
  const id = parseId(req.params.id);
  if (!id) throw new HttpError(400, 'Невалидно ID');
  return id;
}

// GET /api/mixes?q=&minRating=&sort=&order=
export async function list(req, res) {
  res.json(await mixService.listMixes(parseMixQuery(req.query)));
}

// GET /api/mixes/:id
export async function getOne(req, res) {
  res.json(await mixService.getMixById(requireId(req)));
}

// POST /api/mixes
export async function create(req, res) {
  const mix = await mixService.createMix(validateMix(req.body));
  res.status(201).json(mix);
}

// PUT /api/mixes/:id
export async function update(req, res) {
  const id = requireId(req);
  res.json(await mixService.updateMix(id, validateMix(req.body)));
}

// DELETE /api/mixes/:id
export async function remove(req, res) {
  await mixService.deleteMix(requireId(req));
  res.status(204).end();
}

// POST /api/mixes/:id/play
export async function registerPlay(req, res) {
  res.json(await mixService.registerPlay(requireId(req)));
}
