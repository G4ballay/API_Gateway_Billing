import { body } from 'express-validator';
import { validatePositiveInt, validateText } from './common.validations.middleware.js';

const SLUG = 'El slug lleva de 2 a 30 letras sin acento, números o guiones';
const URL_FORMAT = 'La dirección debe empezar con http:// o https://';

const isHttpUrl = (value: string): boolean =>
  URL.canParse(value) && /^https?:$/.test(new URL(value).protocol);

const validateName = () => validateText('name', 'El nombre debe tener entre 1 y 60 caracteres', { max: 60 });

export const validateServiceUpdate = () => [
  validateName(),
  body('description').default(''),
  validateText('description', 'La descripción lleva hasta 200 caracteres', { min: 0, max: 200 }),
  validateText('targetUrl', URL_FORMAT)
    .bail()
    .custom(isHttpUrl)
    .withMessage(URL_FORMAT)
    .customSanitizer((value: string) => value.replace(/\/+$/, '')), // sin la barra final
  validatePositiveInt('costPerCall', 'El costo debe ser un entero mayor que 0'),
];

// El slug va aparte porque solo se elige al crear: las claves apuntan a él
export const validateServiceCreate = () => [
  validateText('slug', SLUG).bail().toLowerCase().matches(/^[a-z0-9-]{2,30}$/).withMessage(SLUG),
  ...validateServiceUpdate(),
];

export const validatePack = () => [
  validateName(),
  validatePositiveInt('credits', 'Los créditos deben ser un entero mayor que 0'),
  validatePositiveInt('amount', 'El precio debe ser mayor que 0'),
];
