import { trace } from '@opentelemetry/api';
import { Request, Response, NextFunction } from 'express';
import { logger } from '../config/logger.js';

const levelOf = (status: number): 'error' | 'warn' | 'info' => {
  if (status >= 500) return 'error';
  return status >= 400 ? 'warn' : 'info';
};

// Una línea por pedido, cuando termina
export const requestLog = (req: Request, res: Response, next: NextFunction): void => {
  const start = performance.now();
  const path = req.originalUrl.split('?')[0]; // sin la query: puede traer datos del cliente

  // El id que une los logs y la traza de este pedido. Sirve para reclamos
  const traceId = trace.getActiveSpan()?.spanContext().traceId;
  if (traceId) res.set('X-Trace-Id', traceId);

  // 'close' y no 'finish': también avisa si el cliente cortó antes de recibir la respuesta
  res.on('close', () => {
    const { apiKey, service, userId } = res.locals;
    const data = {
      method: req.method,
      path,
      status: res.statusCode,
      durationMs: Math.round(performance.now() - start),
      aborted: !res.writableFinished,
      userId: userId ?? apiKey?.userId,
      apiKeyId: apiKey?._id,
      service: service?.slug,
    };
    logger[levelOf(res.statusCode)](data, `${req.method} ${path} ${res.statusCode}`);
  });

  next();
};