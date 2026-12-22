import { Router } from 'express';
import { createKey, listKeys, revokeKey } from '../../controllers/keysControllers.js';
import { requireAuth } from '../../middlewares/requireAuth.js';

const router = Router();

router.use(requireAuth); // protege las tres rutas de abajo

router.get('/', listKeys);
router.post('/', createKey);
router.patch('/:id/revoke', revokeKey);

export default router;