import { Router } from 'express';
import { AuthController } from '../../controllers/auth.controller.js';
import { validate } from '../../middlewares/validate-request.middleware.js';
import * as validations from '../../middlewares/validations/auth.validations.middleware.js';

const controller = new AuthController();
const router = Router();

router.post('/register', validate(validations.validateRegister()), (req, res) => controller.register(req, res));
router.post('/login', validate(validations.validateLogin()), (req, res) => controller.login(req, res));
router.post('/forgot-password', validate(validations.validateForgotPassword()), (req, res) =>
  controller.forgotPassword(req, res)
);
router.post('/reset-password', validate(validations.validateResetPassword()), (req, res) =>
  controller.resetPassword(req, res)
);

export default router;
