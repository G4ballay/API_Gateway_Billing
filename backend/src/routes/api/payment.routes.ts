import { Router } from 'express';
import {
  createPayment,
  getPayment,
  listPacks,
  returnToPanel,
} from '../../controllers/payment.controller.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';

const router = Router();

router.get('/return/:id', returnToPanel); // sin token: llega desde Mercado Pago

router.use(requireAuth); // protege las rutas de abajo

router.get('/packs', listPacks); // antes de /:id, si no "packs" se toma como un id
router.post('/', createPayment);
router.get('/:id', getPayment);

export default router;