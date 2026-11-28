import { Router } from 'express';
import * as ctrl from '../controllers/match.controller.js';

const router = Router();

router.get('/compare', ctrl.compare);
router.get('/random', ctrl.random);

export default router;
