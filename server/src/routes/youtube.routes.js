import { Router } from 'express';
import * as ctrl from '../controllers/youtube.controller.js';

const router = Router();

router.get('/oembed', ctrl.oembed);
router.get('/search', ctrl.search);

export default router;
