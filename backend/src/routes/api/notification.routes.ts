import { Router } from 'express';
import { NotificationController } from '../../controllers/notification.controller.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate-request.middleware.js';
import { validatePage } from '../../middlewares/validations/common.validations.middleware.js';

const controller = new NotificationController();
const router = Router();

router.use(requireAuth); // protege las tres rutas de abajo

router.get('/', validate([validatePage()]), (req, res) => controller.list(req, res));
router.patch('/read-all', (req, res) => controller.markAllAsRead(req, res));
router.patch('/:id/read', (req, res) => controller.markAsRead(req, res));

export default router;
