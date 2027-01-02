import { Router } from 'express';
import { ServiceController } from '../../controllers/service.controller.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';

const controller = new ServiceController();
const router = Router();

router.get('/', requireAuth, (req, res) => controller.list(req, res));

export default router;
