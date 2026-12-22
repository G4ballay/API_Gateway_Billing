import { Router } from 'express';
import { listServices } from '../../controllers/serviceController.js';
import { requireAuth } from '../../middlewares/requireAuth.js';

const router = Router();

router.get('/', requireAuth, listServices);

export default router;