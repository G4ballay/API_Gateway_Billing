import { Request, Response } from 'express';
import { isValidObjectId } from 'mongoose';
import { NotificationModel } from '../models/Notification.js';
import { paginate } from '../utils/paginate.js';

export const listNotifications = async (req: Request, res: Response): Promise<void> => {
  const { userId } = res.locals;
  const page = await paginate(NotificationModel, { userId }, {
    page: req.query.page,
    select: 'type title body read createdAt',
  });
  const unread = await NotificationModel.countDocuments({ userId, read: false });

  res.json({ ...page, unread });
};

export const markAsRead = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  // Por id Y por dueño, como en revokeKey
  const notification = isValidObjectId(id)
    ? await NotificationModel.findOneAndUpdate({ _id: id, userId: res.locals.userId }, { read: true })
    : null;

  if (!notification) {
    res.status(404).json({ error: 'Notificación no encontrada' });
    return;
  }
  res.json({ message: 'Notificación leída' });
};

export const markAllAsRead = async (_req: Request, res: Response): Promise<void> => {
  await NotificationModel.updateMany({ userId: res.locals.userId, read: false }, { read: true });
  res.json({ message: 'Notificaciones leídas' });
};