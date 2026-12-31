import { Router } from 'express';
import * as admin from '../../controllers/admin.controller.js';
import { requireAdmin } from '../../middlewares/admin.middleware.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';

const router = Router();

router.use(requireAuth, requireAdmin); // protege todo lo de abajo
router.param('id', admin.checkId); // corre antes de cualquier ruta que tenga :id

router.get('/services', admin.listAllServices);
router.post('/services', admin.createService);
router.patch('/services/:id', admin.updateService);
router.patch('/services/:id/disable', admin.disableService);
router.patch('/services/:id/enable', admin.enableService);

router.get('/packs', admin.listAllPacks);
router.post('/packs', admin.createPack);
router.patch('/packs/:id', admin.updatePack);
router.patch('/packs/:id/disable', admin.disablePack);
router.patch('/packs/:id/enable', admin.enablePack);

router.get('/actions', admin.listActions);

export default router;