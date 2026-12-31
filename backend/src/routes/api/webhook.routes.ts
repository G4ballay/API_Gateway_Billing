import { Router } from 'express';
import { mercadoPagoWebhook } from '../../controllers/webhook.controller.js';
import { verifyWebhook } from '../../middlewares/verify-webhook.middleware.js';

const router = Router();

router.post('/mercadopago', verifyWebhook, mercadoPagoWebhook);

export default router;