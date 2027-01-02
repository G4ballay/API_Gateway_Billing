import { Notice, Notification } from '../../domain/notification.js';
import { Page } from '../../domain/page.js';
import { Transaction } from './transaction.interface.js';

export interface INotificationRepository {
  createMany(notices: (Notice & { byEmail: boolean })[], tx?: Transaction): Promise<void>;
  findPage(userId: string, page: number): Promise<Page<Notification>>;
  countUnread(userId: string): Promise<number>;
  markAsRead(id: string, userId: string): Promise<boolean>;
  markAllAsRead(userId: string): Promise<void>;

  // Toma el próximo mail pendiente y lo reserva, para que nadie más lo mande mientras tanto
  claimNextEmail(reservedUntil: Date): Promise<Notification | null>;
  markEmailSent(id: string): Promise<void>;
  markEmailFailed(id: string): Promise<void>;
  retryEmailAt(id: string, date: Date): Promise<void>;

  // Llama a listener con el dueño de cada aviso que se guarda, desde ahora
  onCreated(listener: (userId: string) => void): void;
}
