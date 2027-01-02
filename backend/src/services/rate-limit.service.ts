import { redis } from '../config/redis.js';

const BURST_SECONDS = 10; // el balde lleno alcanza para 10 segundos de uso normal
const REDIS_TIMEOUT_MS = 300;

export interface RateLimitResult {
  allowed: boolean;
  remaining: number; // fichas que quedan en el balde
  retryAfter: number; // segundos hasta que haya una ficha
}

// Corre dentro de Redis, de principio a fin, sin que se intercale otro pedido
const TOKEN_BUCKET = `
local capacidad = tonumber(ARGV[1])
local porSegundo = tonumber(ARGV[2])

-- La hora la pone Redis: es una sola, aunque haya varias copias del backend
local hora = redis.call('TIME')
local ahora = tonumber(hora[1]) + tonumber(hora[2]) / 1000000

-- 1. Leer el balde. Si no existe, está lleno
local balde = redis.call('HMGET', KEYS[1], 'fichas', 'fecha')
local fichas = tonumber(balde[1]) or capacidad
local fecha = tonumber(balde[2]) or ahora

-- 2. Reponer según el tiempo que pasó, sin rebalsar
local pasaron = math.max(0, ahora - fecha)
fichas = math.min(capacidad, fichas + pasaron * porSegundo)

-- 3. Sacar una ficha, si hay
local permitido = 0
local espera = 0
if fichas >= 1 then
  fichas = fichas - 1
  permitido = 1
else
  espera = math.ceil((1 - fichas) / porSegundo)
end

-- 4. Guardar. Cuando pasó el tiempo de llenarse, Redis puede borrarlo
redis.call('HSET', KEYS[1], 'fichas', tostring(fichas), 'fecha', string.format('%.6f', ahora))
redis.call('EXPIRE', KEYS[1], math.ceil(capacidad / porSegundo))

return { permitido, math.floor(fichas), espera }
`;

// Corta la espera si Redis está conectado pero no contesta
const withTimeout = <T>(promise: Promise<T>): Promise<T> => {
  const timeout = new Promise<never>((_resolve, reject) => {
    setTimeout(() => reject(new Error('Redis tardó demasiado')), REDIS_TIMEOUT_MS);
  });

  return Promise.race([promise, timeout]);
};

export class RateLimitService {
  async hit(id: string, limit: number): Promise<RateLimitResult> {
    if (!redis.isReady) {
      throw new Error('Redis desconectado'); // no esperar a que vuelva
    }

    const perSecond = limit / 60;
    const capacity = Math.max(1, Math.ceil(perSecond * BURST_SECONDS));

    const reply = await withTimeout(
      redis.eval(TOKEN_BUCKET, {
        keys: [`bucket:${id}`],
        arguments: [String(capacity), String(perSecond)],
      })
    );

    // eval no sabe qué devuelve el script, así que se lo decimos nosotros
    const [allowed, remaining, retryAfter] = reply as [number, number, number];

    return { allowed: allowed === 1, remaining, retryAfter };
  }
}
