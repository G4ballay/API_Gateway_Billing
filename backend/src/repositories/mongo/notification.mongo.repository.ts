import { logger } from '../../config/logger.js';
import { Notice, Notification } from '../../domain/notification.js';
import { Page } from '../../domain/page.js';
import { EmailStatus } from '../../enums/email-status.enum.js';
import { isId } from '../../utils/id.utils.js';
import { INotificationRepository } from '../interfaces/notification.repository.interface.js';
import { Transaction } from '../interfaces/transaction.interface.js';
import { NotificationModel } from './models/notification.model.js';
import { paginate } from './paginate.js';
import { toPlain } from './to-plain.js';

const RETRY_MS = 5000;

export class NotificationMongoRepository implements INotificationRepository {
  async createMany(notices: (Notice & { byEmail: boolean })[], tx?: Transaction): Promise<void> {
    await NotificationModel.insertMany(
      // email: {} toma los valores por defecto del modelo, o sea: pendiente de mandar
      notices.map(({ byEmail, ...notice }) => (byEmail ? { ...notice, email: {} } : notice)),
      { session: tx }
    );
  }

  findPage(userId: string, page: number): Promise<Page<Notification>> {
    return paginate<Notification>(NotificationModel, { userId }, page, 'type title body read createdAt');
  }

  countUnread(userId: string): Promise<number> {
    return NotificationModel.countDocuments({ userId, read: false }).exec();
  }

  async markAsRead(id: string, userId: string): Promise<boolean> {
    if (!isId(id)) return false;
    return (await NotificationModel.findOneAndUpdate({ _id: id, userId }, { read: true })) !== null;
  }

  async markAllAsRead(userId: string): Promise<void> {
    await NotificationModel.updateMany({ userId, read: false }, { read: true });
  }

  async claimNextEmail(reservedUntil: Date): Promise<Notification | null> {
    const doc = await NotificationModel.findOneAndUpdate(
      { 'email.status': EmailStatus.PENDING, 'email.nextAttemptAt': { $lte: new Date() } },
      { $inc: { 'email.attempts': 1 }, $set: { 'email.nextAttemptAt': reservedUntil } },
      { returnDocument: 'after' }
    );
    return doc && toPlain<Notification>(doc);
  }

  async markEmailSent(id: string): Promise<void> {
    await NotificationModel.updateOne({ _id: id }, { $set: { 'email.status': EmailStatus.SENT } });
  }

  async markEmailFailed(id: string): Promise<void> {
    await NotificationModel.updateOne({ _id: id }, { $set: { 'email.status': EmailStatus.FAILED } });
  }

  async retryEmailAt(id: string, date: Date): Promise<void> {
    await NotificationModel.updateOne({ _id: id }, { $set: { 'email.nextAttemptAt': date } });
  }

  // MongoDB nos cuenta cada aviso que se guarda, sin importar qué parte del código lo guardó
  onCreated(listener: (userId: string) => void): void {
    const stream = NotificationModel.watch([{ $match: { operationType: 'insert' } }]);

    stream.on('change', (change) => {
      if (change.operationType === 'insert') listener(String(change.fullDocument.userId));
    });

    stream.on('error', (error) => {
      logger.error({ err: error }, 'Avisos en vivo')
      stream.close().catch(() => {});
      setTimeout(() => this.onCreated(listener), RETRY_MS);
    });
  }
}
