import { Request, Response, NextFunction } from 'express';
import { gatewayRequests } from '../config/metrics.js';

const outcomeOf = (res: Response): string => {
  if (!res.writableFinished) return 'cancelado'; // el cliente cortó antes
  if (res.locals.usageId) {
    // Se cobró: el pedido llegó al servicio
    if (res.statusCode >= 500) return 'servicio_caido';
    return res.statusCode >= 400 ? 'error_del_cliente' : 'ok';
  }
  if (res.statusCode >= 500) return 'error_interno';
  if (res.statusCode === 429) return 'limite';
  if (res.statusCode === 402) return 'sin_creditos';
  return 'rechazado'; // clave inválida, de otro servicio o servicio cerrado
};

export const gatewayMetrics = (_req: Request<{ slug: string }>, res: Response, next: NextFunction): void => {
  res.on('close', () => {
    gatewayRequests.add(1, {
      // No usar req.params.slug: lo escribe el cliente y crearía una serie por cada valor inventado
      service: res.locals.service?.slug ?? 'desconocido',
      outcome: outcomeOf(res),
    });
  });

  next();
};