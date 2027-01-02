import { Router } from 'express';
import { ApiKeyController } from '../../controllers/api-key.controller.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate-request.middleware.js';
import { validateApiKeyCreate } from '../../middlewares/validations/api-key.validations.middleware.js';

const controller = new ApiKeyController();
const router = Router();

router.use(requireAuth); // protege las tres rutas de abajo

router.get('/', (req, res) => controller.list(req, res));
router.post('/', validate(validateApiKeyCreate()), (req, res) => controller.create(req, res));
router.patch('/:id/revoke', (req, res) => controller.revoke(req, res));

export default router;
