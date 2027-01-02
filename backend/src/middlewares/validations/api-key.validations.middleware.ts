import { validateText } from './common.validations.middleware.js';

export const validateApiKeyCreate = () => [
  validateText('name', 'El nombre debe tener entre 1 y 60 caracteres', { max: 60 }),
  validateText('serviceSlug', 'Elegí un servicio válido'),
];
