import { Router } from 'express';
import { authIpLimit } from '../middlewares/ip-limit.middleware.js';
import adminRoutes from './api/admin.routes.js';
import apiKeyRoutes from './api/api-key.routes.js';
import authRoutes from './api/auth.routes.js';
import healthCheckRoutes from './api/health-check.routes.js';
import notificationRoutes from './api/notification.routes.js';
import paymentRoutes from './api/payment.routes.js';
import serviceRoutes from './api/service.routes.js';
import usageRoutes from './api/usage.routes.js';
import userRoutes from './api/user.routes.js';
import webhookRoutes from './api/webhook.routes.js';

const router = Router();

router.use('/health', healthCheckRoutes);
router.use('/auth', authIpLimit, authRoutes);
router.use('/users', userRoutes);
router.use('/keys', apiKeyRoutes);
router.use('/services', serviceRoutes);
router.use('/payments', paymentRoutes);
router.use('/webhooks', webhookRoutes);
router.use('/usage', usageRoutes);
router.use('/admin', adminRoutes);
router.use('/notifications', notificationRoutes);

export default router;
