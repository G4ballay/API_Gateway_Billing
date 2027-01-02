import { Router } from 'express';
import { UserController } from '../../controllers/user.controller.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { authIpLimit } from '../../middlewares/ip-limit.middleware.js';
import { validate } from '../../middlewares/validate-request.middleware.js';
import { validateUserUpdate } from '../../middlewares/validations/user.validations.middleware.js';

const controller = new UserController();
const router = Router();

router.get('/me', requireAuth, (req, res) => controller.getMe(req, res));
router.patch('/me', authIpLimit, requireAuth, validate(validateUserUpdate()), (req, res) =>
  controller.updateMe(req, res)
);

export default router;
