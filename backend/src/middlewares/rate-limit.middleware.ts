import { Request, Response, NextFunction } from 'express';
import { AbuseService } from '../services/abuse.service.js';
import { RateLimitService } from '../services/rate-limit.service.js';
import { errorText } from '../utils/error.utils.js';
import { logger } from '../config/logger.js';

const rateLimitService = new RateLimitService();
const abuseService = new AbuseService();

// Tope de la cuenta, sumando todas sus claves
const USER_LIMIT_PER_MIN = Number(process.env.USER_RATE_LIMIT_PER_MIN) || 100;

export const rateLimit = async (
  _req: Request<{ slug: string }>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { apiKey } = res.locals;

  // El orden importa: si la clave ya se pasó, el pedido no gasta cupo de la cuenta
  const checks = [
    { id: `key:${apiKey._id}`, limit: apiKey.rateLimitPerMin, owner: 'esta API Key', subject: `tu clave "${apiKey.name}"` },
    { id: `user:${apiKey.userId}`, limit: USER_LIMIT_PER_MIN, owner: 'tu cuenta', subject: 'tu cuenta' },
  ];

  let lowest = Infinity;

  try {
    for (const { id, limit, owner, subject } of checks) {
      const result = await rateLimitService.hit(id, limit);

      // Los headers informan el límite que está más cerca de agotarse
      if (result.remaining <= lowest) {
        lowest = result.remaining;
        res.set('X-RateLimit-Limit', String(limit));
        res.set('X-RateLimit-Remaining', String(result.remaining));
      }

      if (!result.allowed) {
        abuseService
          .reportRejection({ id, userId: apiKey.userId, subject, limit })
          .catch((error) => logger.error({ err: error }, 'Aviso de abuso'));
        res.set('Retry-After', String(result.retryAfter));
        res.status(429).json({
          error: `Superaste el límite de ${limit} pedidos por minuto de ${owner}`,
          retryAfter: result.retryAfter,
        });
        return;
      }
    }
  } catch (error) {
    // Redis no responde: dejamos pasar. Los créditos siguen limitando el gasto.
    logger.warn({ err: error }, 'Rate limit desactivado')
  }

  next();
};
