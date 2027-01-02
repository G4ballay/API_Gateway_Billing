import { body } from 'express-validator';
import { validateText } from './common.validations.middleware.js';

const NAMES = 'Nombre y apellido son obligatorios, de hasta 50 caracteres';
const USERNAME = 'El usuario lleva de 3 a 20 letras sin acento, números o guiones bajos';
const DNI = 'El DNI es obligatorio y lleva 7 u 8 números';
const EMAIL = 'El email no es válido';

export const validateProfile = () => [
  validateText('username', USERNAME).bail().toLowerCase().matches(/^[a-z0-9_]{3,20}$/).withMessage(USERNAME),
  validateText('firstName', NAMES, { max: 50 }),
  validateText('lastName', NAMES, { max: 50 }),
  validateText('dni', DNI)
    .bail()
    .customSanitizer((value: string) => value.replace(/[.\s]/g, ''))
    .matches(/^\d{7,8}$/)
    .withMessage(DNI),
];

export const validateEmail = () =>
  validateText('email', EMAIL).bail().toLowerCase().matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/).withMessage(EMAIL);

export const validateUserUpdate = () => [
  ...validateProfile(),
  validateEmail(),
  body('currentPassword').default('').isString().withMessage('La contraseña actual no es correcta'),
];
