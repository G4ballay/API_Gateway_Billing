import { Router } from 'express';
import { UsageController } from '../../controllers/usage.controller.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate-request.middleware.js';
import { validateUsageList } from '../../middlewares/validations/usage.validations.middleware.js';

const controller = new UsageController();
const router = Router();

router.get('/', requireAuth, validate(validateUsageList()), (req, res) => controller.list(req, res));

export default router;
