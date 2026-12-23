import express, { Router } from 'express';
import { requireApiKey } from '../../middlewares/requireApiKey.js';
import { chargeRequest } from '../../middlewares/chargeRequest.js';
import { proxyRequest } from '../../controllers/gatewayController.js';

const router = Router();

router.use(
  '/:slug',
  requireApiKey, // 1. ¿la clave vale para este servicio?
  // 2. acá va a ir el rate limiting con Redis
  express.raw({ type: () => true, limit: '100kb' }), // lee el cuerpo sin interpretarlo
  chargeRequest, // 3. cobra
  proxyRequest // 4. reenvía al servicio
);

export default router;