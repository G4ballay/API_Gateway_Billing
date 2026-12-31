import { Router } from 'express';
import { listUsage } from '../../controllers/usage.controller.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';

const router = Router();

router.get('/', requireAuth, listUsage);

export default router;