// Събира всички routes под общ префикс /api (виж app.js).
import { Router } from 'express';
import trackRoutes from './track.routes.js';
import mixRoutes from './mix.routes.js';
import matchRoutes from './match.routes.js';
import youtubeRoutes from './youtube.routes.js';
import { stats } from '../controllers/stats.controller.js';
import { pool } from '../config/db.js';

const router = Router();

// Проверка дали сървърът и базата работят: GET /api/health
router.get('/health', async (_req, res) => {
  await pool.query('SELECT 1');
  res.json({ status: 'ok', database: 'connected', time: new Date().toISOString() });
});

router.use('/tracks', trackRoutes);
router.use('/mixes', mixRoutes);
router.use('/match', matchRoutes);
router.use('/youtube', youtubeRoutes);
router.get('/stats', stats);

export default router;
