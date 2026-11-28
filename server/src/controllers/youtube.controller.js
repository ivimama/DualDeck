import * as youtubeService from '../services/youtube.service.js';
import { HttpError } from '../utils/HttpError.js';

// GET /api/youtube/oembed?url=https://youtu.be/...
export async function oembed(req, res) {
  if (!req.query.url) throw new HttpError(400, 'Липсва параметър url');
  res.json(await youtubeService.getOEmbed(String(req.query.url)));
}

// GET /api/youtube/search?q=daft+punk
export async function search(req, res) {
  const q = String(req.query.q ?? '').trim();
  if (q.length < 2) throw new HttpError(400, 'Въведете поне 2 символа за търсене');
  res.json(await youtubeService.searchVideos(q));
}
