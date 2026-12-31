import { Types } from 'mongoose';
import { ABUSE_COOLDOWN_SECONDS, ABUSE_REJECTIONS, ABUSE_WINDOW_SECONDS } from '../config/notifications.js';
import { redis } from '../config/redis.js';
import { notify } from './notifications/notifications.service.js';

interface Rejection {
  id: string; // key:<id> o user:<id>, el mismo que usa el balde
  userId: Types.ObjectId;
  subject: string; // 'tu cuenta' o 'tu clave "x"'
  limit: number;
}

// Se llama por cada 429 del gateway
export const reportRejection = async ({ id, userId, subject, limit }: Rejection): Promise<void> => {
  const countKey = `abuse:count:${id}`;
  const notifiedKey = `abuse:notified:${id}`;

  // 1. Suma uno. NX: el vencimiento se pone una vez, al empezar la ventana
  const [count] = await redis.multi().incr(countKey).expire(countKey, ABUSE_WINDOW_SECONDS, 'NX').exec();
  if (Number(count) < ABUSE_REJECTIONS) return;

  // 2. NX: solo el primero logra crear la clave. Mientras exista, no se avisa de nuevo
  const isFirst = await redis.set(notifiedKey, '1', {
    condition: 'NX',
    expiration: { type: 'EX', value: ABUSE_COOLDOWN_SECONDS },
  });
  if (!isFirst) return;

  try {
    await notify([
      {
        userId,
        type: 'rate_limit',
        title: 'Muchos pedidos rechazados',
        body: `Rechazamos ${count} pedidos de ${subject} por superar el límite de ${limit} por minuto. Si no fuiste vos, revocá la clave.`,
      },
    ]);
  } catch (error) {
    await redis.del(notifiedKey); // no se pudo guardar: que el próximo rechazo lo intente
    throw error;
  }
};