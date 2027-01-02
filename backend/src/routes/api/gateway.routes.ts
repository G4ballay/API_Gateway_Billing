import express, { Router } from 'express';
import { GatewayController } from '../../controllers/gateway.controller.js';
import { requireApiKey } from '../../middlewares/api-key.middleware.js';
import { chargeRequest } from '../../middlewares/charge-request.middleware.js';
import { rateLimit } from '../../middlewares/rate-limit.middleware.js';
import { gatewayMetrics } from '../../middlewares/gateway-metrics.middleware.js';

const controller = new GatewayController();
const router = Router();

router.use(
  '/:slug',
  gatewayMetrics, // 0. métricas de uso
  requireApiKey, // 1. ¿la clave vale para este servicio?
  rateLimit, // 2. ¿le quedan pedidos a la clave y a la cuenta?
  express.raw({ type: () => true, limit: '100kb' }), // lee el cuerpo sin interpretarlo
  chargeRequest, // 3. cobra
  (req, res) => controller.proxy(req, res) // 4. reenvía al servicio
);

export default router;
