import { Router } from 'express';
import { requireAuth } from '../../middlewares/requireAuth.js';
import { getMe, updateMe } from '../../controllers/usersController.js';
import { authIpLimit } from '../../middlewares/ipLimit.js';

const router = Router();

router.get('/me', requireAuth , getMe);
router.patch('/me', authIpLimit, requireAuth, updateMe);

export default router;