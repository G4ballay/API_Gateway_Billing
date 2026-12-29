import { Router } from 'express';
import { listUsage } from '../../controllers/usageController.js';
import { requireAuth } from '../../middlewares/requireAuth.js';

const router = Router();

router.get('/', requireAuth, listUsage);

export default router;