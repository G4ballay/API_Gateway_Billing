import { Router } from 'express';
import { mercadoPagoWebhook } from '../../controllers/webhookController.js';
import { verifyWebhook } from '../../middlewares/verifyWebhook.js';

const router = Router();

router.post('/mercadopago', verifyWebhook, mercadoPagoWebhook);

export default router;