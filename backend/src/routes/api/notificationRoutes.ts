import { Router } from 'express';
import { listNotifications, markAllAsRead, markAsRead } from '../../controllers/notificationsController.js';
import { requireAuth } from '../../middlewares/requireAuth.js';

const router = Router();

router.use(requireAuth); // protege las tres rutas de abajo

router.get('/', listNotifications);
router.patch('/read-all', markAllAsRead);
router.patch('/:id/read', markAsRead);

export default router;