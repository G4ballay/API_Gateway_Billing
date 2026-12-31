import { ClientSession, isValidObjectId } from 'mongoose';
import { AppError } from '../errors/domain.errors.js';
import { INotification, NotificationModel } from '../repositories/mongo/models/notification.model.js';
import { paginate } from '../repositories/mongo/paginate.js';

// Puede repetirse cada hora, así que queda solo en la campanita
const PANEL_ONLY: INotification['type'][] = ['rate_limit'];

export type Notice = Pick<INotification, 'userId' | 'type' | 'title' | 'body'>;

// Con session, los avisos se guardan solo si se guarda también lo que los causó
export const notify = async (notices: Notice[], session?: ClientSession): Promise<void> => {
  if (notices.length === 0) return;
  await NotificationModel.insertMany(
    notices.map((notice) => (PANEL_ONLY.includes(notice.type) ? notice : { ...notice, email: {} })),
    { session }
  );
};

export const listNotifications = async (userId: string, page: unknown) => {
  const result = await paginate(NotificationModel, { userId }, {
    page,
    select: 'type title body read createdAt',
  });
  const unread = await NotificationModel.countDocuments({ userId, read: false });

  return { ...result, unread };
};

export const markAsRead = async (userId: string, id: string): Promise<void> => {
  // Por id Y por dueño, como en revokeKey
  const notification = isValidObjectId(id)
    ? await NotificationModel.findOneAndUpdate({ _id: id, userId }, { read: true })
    : null;

  if (!notification) throw new AppError(404, 'Notificación no encontrada');
};

export const markAllAsRead = async (userId: string): Promise<void> => {
  await NotificationModel.updateMany({ userId, read: false }, { read: true });
};