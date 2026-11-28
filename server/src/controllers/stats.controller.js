import { getStats } from '../services/stats.service.js';

// GET /api/stats
export async function stats(_req, res) {
  res.json(await getStats());
}
