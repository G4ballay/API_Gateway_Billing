import { EmailStatus } from '../enums/email-status.enum.js';
import { NotificationType } from '../enums/notification-type.enum.js';

export interface Notification {
  _id: string;
  userId: string; // para quién
  type: NotificationType;
  title: string;
  body: string;
  read: boolean;
  email?: { status: EmailStatus; attempts: number; nextAttemptAt: Date };
  createdAt: Date;
}

// Un aviso que todavía no se guardó
export type Notice = Pick<Notification, 'userId' | 'type' | 'title' | 'body'>;
