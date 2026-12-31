import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { getMe, updateMe } from '../../controllers/user.controller.js';
import { authIpLimit } from '../../middlewares/ip-limit.middleware.js';

const router = Router();

router.get('/me', requireAuth , getMe);
router.patch('/me', authIpLimit, requireAuth, updateMe);

export default router;