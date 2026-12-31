import { Router } from 'express';
import { listServices } from '../../controllers/service.controller.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';

const router = Router();

router.get('/', requireAuth, listServices);

export default router;