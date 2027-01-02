import { Request, Response, NextFunction } from 'express';
import { RateLimitService } from '../services/rate-limit.service.js';
import { errorText } from '../utils/error.utils.js';
import { logger } from '../config/logger.js';

const rateLimitService = new RateLimitService();

// Fabrica un middleware: cada nombre tiene sus propios baldes en Redis
const createIpLimit = (name: string, limit: number) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await rateLimitService.hit(`ip:${name}:${req.ip}`, limit);

      if (!result.allowed) {
        res.set('Retry-After', String(result.retryAfter));
        res.status(429).json({
          error: `Demasiados pedidos desde esta IP. Probá de nuevo en ${result.retryAfter} s`,
          retryAfter: result.retryAfter,
        });
        return;
      }
    } catch (error) {
      // Redis no responde: dejamos pasar, igual que en rateLimit
      logger.warn({ err: error }, 'Límite por IP desactivado')
    }

    next();
  };
};

// Para toda la app. Alto a propósito: varias personas pueden compartir una IP
export const globalIpLimit = createIpLimit(
  'global',
  Number(process.env.IP_RATE_LIMIT_PER_MIN) || 300
);

// Para login y registro, que son caros (bcrypt) y sensibles (contraseñas)
export const authIpLimit = createIpLimit(
  'auth',
  Number(process.env.AUTH_IP_RATE_LIMIT_PER_MIN) || 20
);
