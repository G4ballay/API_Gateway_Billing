import http from 'http';
import { Server } from 'socket.io';
import { repositories } from '../factories/repository.factory.js';
import { AuthService } from '../services/auth.service.js';

const roomOf = (userId: string): string => `user:${userId}`;

export const startSocket = (server: http.Server): void => {
  const authService = new AuthService();
  const io = new Server(server, {
    cors: { origin: process.env.FRONTEND_URL || 'http://localhost:5173' },
  });

  // Corre una vez por conexión, como requireAuth en un pedido
  io.use(async (socket, next) => {
    try {
      const { userId, exp } = await authService.checkSession(String(socket.handshake.auth.token));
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

  // Cada aviso que se guarda llega a las pestañas de su dueño
  repositories.notification.onCreated((userId) => io.to(roomOf(userId)).emit('notification'));
};