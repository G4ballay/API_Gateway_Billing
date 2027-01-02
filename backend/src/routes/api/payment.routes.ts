import { Router } from 'express';
import { PaymentController } from '../../controllers/payment.controller.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate-request.middleware.js';
import { validatePaymentCreate } from '../../middlewares/validations/payment.validations.middleware.js';

const controller = new PaymentController();
const router = Router();

router.get('/return/:id', (req, res) => controller.returnToPanel(req, res)); // sin token: llega desde Mercado Pago

router.use(requireAuth); // protege las rutas de abajo

router.get('/packs', (req, res) => controller.listPacks(req, res)); // antes de /:id, si no "packs" se toma como un id
router.post('/', validate(validatePaymentCreate()), (req, res) => controller.create(req, res));
router.get('/:id', (req, res) => controller.get(req, res));

export default router;
