import { Router } from 'express';
import { AdminController } from '../../controllers/admin.controller.js';
import { requireAdmin, requireAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate-request.middleware.js';
import * as validations from '../../middlewares/validations/admin.validations.middleware.js';
import { validatePage } from '../../middlewares/validations/common.validations.middleware.js';

const controller = new AdminController();
const router = Router();

router.use(requireAuth, requireAdmin); // protege todo lo de abajo

router.get('/services', (req, res) => controller.listServices(req, res));
router.post('/services', validate(validations.validateServiceCreate()), (req, res) =>
  controller.createService(req, res)
);
router.patch('/services/:id', validate(validations.validateServiceUpdate()), (req, res) =>
  controller.updateService(req, res)
);
router.patch('/services/:id/disable', (req, res) => controller.disableService(req, res));
router.patch('/services/:id/enable', (req, res) => controller.enableService(req, res));

router.get('/packs', (req, res) => controller.listPacks(req, res));
router.post('/packs', validate(validations.validatePack()), (req, res) => controller.createPack(req, res));
router.patch('/packs/:id', validate(validations.validatePack()), (req, res) =>
  controller.updatePack(req, res)
);
router.patch('/packs/:id/disable', (req, res) => controller.setPackEnabled(req, res, false));
router.patch('/packs/:id/enable', (req, res) => controller.setPackEnabled(req, res, true));

router.get('/actions', validate([validatePage()]), (req, res) => controller.listActions(req, res));

export default router;
