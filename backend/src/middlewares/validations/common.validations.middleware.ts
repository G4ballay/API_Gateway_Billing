import { body, param, query } from 'express-validator';

interface TextOptions {
  location?: typeof body | typeof param | typeof query;
  min?: number;
  max?: number;
}

// Un texto, sin espacios en las puntas. isString primero: un objeto como { "$ne": null }
// llegaría a MongoDB como una consulta
export const validateText = (
  field: string,
  message: string,
  { location = body, min = 1, max }: TextOptions = {}
) =>
  location(field)
    .isString()
    .withMessage(message)
    .bail() // si esta falla, no sigue con las de abajo
    .trim()
    .isLength({ min, max })
    .withMessage(message);

// Un número entero mayor que 0. No acepta "5" entre comillas
export const validatePositiveInt = (field: string, message: string) =>
  body(field)
    .custom((value) => Number.isInteger(value) && value > 0)
    .withMessage(message);

// Nunca falla: si la página no sirve, el repositorio devuelve la primera
export const validatePage = () => query('page').toInt();
