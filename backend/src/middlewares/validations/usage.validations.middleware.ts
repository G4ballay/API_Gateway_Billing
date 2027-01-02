import { query } from 'express-validator';
import { isId } from '../../utils/id.utils.js';
import { validatePage } from './common.validations.middleware.js';

const INVALID = 'Los filtros no son válidos';

const isDate = (value: unknown): boolean => typeof value === 'string' && !isNaN(Date.parse(value));

// Las fechas van de a dos: si está una, la otra también tiene que estar
const validateDate = (field: string, other: string) =>
  query(field)
    .if((_value: unknown, { req }: { req: any }) => req.query[field] !== undefined || req.query[other] !== undefined)
    .custom(isDate)
    .withMessage(INVALID)
    .bail()
    .customSanitizer((value: string) => new Date(value));

export const validateUsageList = () => [
  query('serviceSlug').optional().isString().withMessage(INVALID),
  query('apiKeyId').optional().custom(isId).withMessage(INVALID),
  validateDate('from', 'to'),
  validateDate('to', 'from'),
  validatePage(),
];
