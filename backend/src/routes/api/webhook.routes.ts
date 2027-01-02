import { Router } from 'express';
import { WebhookController } from '../../controllers/webhook.controller.js';
import { verifyWebhook } from '../../middlewares/verify-webhook.middleware.js';

const controller = new WebhookController();
const router = Router();

router.post('/mercadopago', verifyWebhook, (req, res) => controller.mercadoPago(req, res));

export default router;
