import http from 'http';
import { Server } from 'socket.io';
import { NotificationModel } from '../repositories/mongo/models/notification.model.js';
import { verifyToken } from '../utils/jwt.utils.js';
import { checkSession } from '../services/auth.service.js';

const RETRY_MS = 5000;

const roomOf = (userId: unknown): string => `user:${userId}`;

// MongoDB nos cuenta cada aviso que se guarda, sin importar qué parte del código lo guardó
const watchNotifications = (io: Server): void => {
  const stream = NotificationModel.watch([{ $match: { operationType: 'insert' } }]);

  stream.on('change', (change) => {
    if (change.operationType !== 'insert') return;
    io.to(roomOf(change.fullDocument.userId)).emit('notification');
  });

  stream.on('error', (error) => {
    console.error('Avisos en vivo:', error.message);
    stream.close().catch(() => {});
    setTimeout(() => watchNotifications(io), RETRY_MS);
  });
};

export const startSocket = (server: http.Server): void => {
  const io = new Server(server, {
    cors: { origin: process.env.FRONTEND_URL || 'http://localhost:5173' },
  });

  // Corre una vez por conexión, como requireAuth en un pedido
  io.use(async (socket, next) => {
    try {
      const { userId, exp } = await checkSession(String(socket.handshake.auth.token));
      socket.data = { userId, exp };
      next();
    } catch {
      next(new Error('Token inválido o vencido'));
    }
  });

  io.on('connection', (socket) => {
    const { userId, exp } = socket.data;
    socket.join(roomOf(userId)); // todas las pestañas de la misma persona

    // El token se revisó al entrar: cuando vence, hay que cortar a mano
    const timer = setTimeout(() => socket.disconnect(true), exp * 1000 - Date.now());
    socket.on('disconnect', () => clearTimeout(timer));
  });

  watchNotifications(io);
};