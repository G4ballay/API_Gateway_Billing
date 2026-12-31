import { ClientSession } from 'mongoose';
import { INotification, NotificationModel } from '../models/Notification.js';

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