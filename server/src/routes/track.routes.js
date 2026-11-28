// Routes: само свързват URL + HTTP метод → функция от controller.
import { Router } from 'express';
import * as ctrl from '../controllers/track.controller.js';

const router = Router();

router.get('/', ctrl.list);
router.post('/', ctrl.create);
router.get('/:id', ctrl.getOne);
router.put('/:id', ctrl.update);
router.delete('/:id', ctrl.remove);
router.patch('/:id/favorite', ctrl.toggleFavorite);
router.get('/:id/matches', ctrl.matches);
router.get('/:id/mixes', ctrl.mixes);

export default router;
