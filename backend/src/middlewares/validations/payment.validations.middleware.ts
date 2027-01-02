import { validateText } from './common.validations.middleware.js';

export const validatePaymentCreate = () => [validateText('packId', 'Elegí un pack válido')];
