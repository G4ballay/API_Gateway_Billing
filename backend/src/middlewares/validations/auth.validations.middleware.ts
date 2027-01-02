import { body } from 'express-validator';
import { validateEmail, validateProfile } from './user.validations.middleware.js';
import { validateText } from './common.validations.middleware.js';

const CREDENTIALS_REQUIRED = 'Email y contraseña requeridos';

// Una contraseña no lleva trim: los espacios también cuentan
const validatePassword = () =>
  body('password').isString().withMessage(CREDENTIALS_REQUIRED).bail().notEmpty().withMessage(CREDENTIALS_REQUIRED);

// Para contraseñas nuevas. El login no la usa: quien ya tiene una más corta tiene que poder entrar
const validateNewPassword = () =>
  body('password')
    .custom((value) => typeof value === 'string' && value.length >= 8)
    .withMessage('La contraseña lleva al menos 8 caracteres')
    .bail()
    .custom((value) => Buffer.byteLength(value) <= 72) // bcrypt ignora todo lo que pase de 72 bytes
    .withMessage('La contraseña es demasiado larga');

export const validateLogin = () => [validateText('email', CREDENTIALS_REQUIRED), validatePassword()];

export const validateRegister = () => [...validateLogin(), validateNewPassword(), ...validateProfile()];

export const validateForgotPassword = () => [validateEmail()];

export const validateResetPassword = () => [
  validateText('token', 'Falta el token del link'),
  validateNewPassword(),
];
