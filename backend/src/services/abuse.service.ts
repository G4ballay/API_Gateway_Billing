import { ABUSE_COOLDOWN_SECONDS, ABUSE_REJECTIONS, ABUSE_WINDOW_SECONDS } from '../config/notifications.js';
import { redis } from '../config/redis.js';
import { NoticeFactory } from '../factories/notice.factory.js';
import { NotificationService } from './notification.service.js';

interface Rejection {
  id: string; // key:<id> o user:<id>, el mismo que usa el balde
  userId: string;
  subject: string; // 'tu cuenta' o 'tu clave "x"'
  limit: number;
}

export class AbuseService {
  constructor(private readonly notifications = new NotificationService()) {}

  // Se llama por cada 429 del gateway
  async reportRejection({ id, userId, subject, limit }: Rejection): Promise<void> {
    const countKey = `abuse:count:${id}`;
    const notifiedKey = `abuse:notified:${id}`;

    // 1. Suma uno. NX: el vencimiento se pone una vez, al empezar la ventana
    const [reply] = await redis.multi().incr(countKey).expire(countKey, ABUSE_WINDOW_SECONDS, 'NX').exec();
    const count = Number(reply);
    if (count < ABUSE_REJECTIONS) return;

    // 2. NX: solo el primero logra crear la clave. Mientras exista, no se avisa de nuevo
    const isFirst = await redis.set(notifiedKey, '1', {
      condition: 'NX',
      expiration: { type: 'EX', value: ABUSE_COOLDOWN_SECONDS },
    });
    if (!isFirst) return;

    try {
      await this.notifications.notify([NoticeFactory.rateLimit(userId, count, subject, limit)]);
    } catch (error) {
      await redis.del(notifiedKey); // no se pudo guardar: que el próximo rechazo lo intente
      throw error;
    }
  }
}
