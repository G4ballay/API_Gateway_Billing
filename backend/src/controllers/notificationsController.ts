import { Request, Response } from 'express';
import * as notifications from '../services/notifications/notifications.service.js';

export const listNotifications = async (req: Request, res: Response): Promise<void> => {
  res.json(await notifications.listNotifications(res.locals.userId, req.query.page));
};

export const markAsRead = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
  await notifications.markAsRead(res.locals.userId, req.params.id);
  res.json({ message: 'Notificación leída' });
};

export const markAllAsRead = async (_req: Request, res: Response): Promise<void> => {
  await notifications.markAllAsRead(res.locals.userId);
  res.json({ message: 'Notificaciones leídas' });
};