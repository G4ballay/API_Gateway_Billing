import { ErrorRequestHandler } from 'express';
import { DomainError } from '../errors/domain.errors.js';
import { logger } from '../config/logger.js';

// Express lo reconoce como manejador de errores porque recibe 4 parámetros
export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) {
    next(error); // la respuesta ya empezó a salir: que Express corte la conexión
    return;
  }

  if (error instanceof DomainError) {
    res.status(error.status).json({ error: error.message });
    return;
  }

  // Lo lanza express.json cuando el cuerpo está mal escrito o es muy grande
  if (error?.expose) {
    res.status(error.status).json({ error: 'El cuerpo del pedido no es válido' });
    return;
  }

  // Inesperado: el detalle queda en la consola, no en la respuesta
  logger.error({ err: error }, 'Error inesperado')
  res.status(500).json({ error: 'Error interno del servidor' });
};
