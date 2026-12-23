import { redis } from '../config/redis.js';

const WINDOW_SECONDS = 60;
const REDIS_TIMEOUT_MS = 300;

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfter: number; // segundos hasta que se reinicia la ventana
}

// Corta la espera si Redis está conectado pero no contesta
const withTimeout = <T>(promise: Promise<T>): Promise<T> => {
  const timeout = new Promise<never>((_resolve, reject) => {
    setTimeout(() => reject(new Error('Redis tardó demasiado')), REDIS_TIMEOUT_MS);
  });

  return Promise.race([promise, timeout]);
};

export const hitRateLimit = async (id: string, limit: number): Promise<RateLimitResult> => {
  if (!redis.isReady) {
    throw new Error('Redis desconectado'); // no esperar a que vuelva
  }

  const counter = `ratelimit:${id}`;

  // MULTI/EXEC: Redis ejecuta las tres órdenes seguidas, sin intercalar otras
  const [count, , ttl] = await withTimeout(
    redis
      .multi()
      .incr(counter) // suma 1 (si no existe, arranca en 0) y devuelve el total
      .expire(counter, WINDOW_SECONDS, 'NX') // pone el vencimiento solo si no tenía
      .ttl(counter) // cuánto falta para que se borre
      .execTyped()
  );

  return {
    allowed: count <= limit,
    remaining: Math.max(0, limit - count),
    retryAfter: Math.max(1, ttl),
  };
};