import { EMAIL_MAX_ATTEMPTS } from '../config/email.js';
import { logger } from '../config/logger.js';
import { LOW_CREDITS } from '../config/notifications.js';
import { Notice, Notification } from '../domain/notification.js';
import { Service } from '../domain/service.js';
import { NotificationType } from '../enums/notification-type.enum.js';
import { NotFoundError } from '../errors/domain.errors.js';
import { NoticeFactory } from '../factories/notice.factory.js';
import { repositories } from '../factories/repository.factory.js';
import { Transaction } from '../repositories/interfaces/transaction.interface.js';
import { minutesFromNow } from '../utils/date.utils.js';
import { errorText } from '../utils/error.utils.js';
import { EmailService } from './email.service.js';

// Puede repetirse cada hora, así que queda solo en la campanita
const PANEL_ONLY: NotificationType[] = [NotificationType.RATE_LIMIT];

export class NotificationService {
  constructor(
    private readonly notifications = repositories.notification,
    private readonly users = repositories.user,
    private readonly apiKeys = repositories.apiKey,
    private readonly runInTransaction = repositories.runInTransaction,
    private readonly emails = new EmailService()
  ) {}

  // Con tx, los avisos se guardan solo si se guarda también lo que los causó
  async notify(notices: Notice[], tx?: Transaction): Promise<void> {
    if (notices.length === 0) return;
    await this.notifications.createMany(
      notices.map((notice) => ({ ...notice, byEmail: !PANEL_ONLY.includes(notice.type) })),
      tx
    );
  }

  // ---------- La campanita ----------

  async list(userId: string, page: number) {
    const result = await this.notifications.findPage(userId, page);
    return { ...result, unread: await this.notifications.countUnread(userId) };
  }

  async markAsRead(userId: string, id: string): Promise<void> {
    const found = await this.notifications.markAsRead(id, userId);
    if (!found) throw new NotFoundError('Notificación no encontrada');
  }

  async markAllAsRead(userId: string): Promise<void> {
    await this.notifications.markAllAsRead(userId);
  }

  // ---------- Avisos que primero averiguan a quién ----------

  async notifyLowCredits(userId: string): Promise<void> {
    await this.runInTransaction(async (tx) => {
      const balance = await this.users.markLowCredits(userId, LOW_CREDITS, tx);
      if (balance === null) return; // ya se le había avisado
      await this.notify([NoticeFactory.lowCredits(userId, balance)], tx);
    });
  }

  async notifyServiceDisabled(service: Service, tx: Transaction): Promise<void> {
    const owners = await this.apiKeys.findActiveOwners(service.slug, tx);
    await this.notify(owners.map((owner) => NoticeFactory.serviceDisabled(owner, service)), tx);
  }

  // Hay que llamarla antes de revocar: después ya no se sabe cuáles estaban activas
  async notifyKeysRevoked(service: Service, tx: Transaction): Promise<void> {
    const owners = await this.apiKeys.findActiveOwners(service.slug, tx, service.keysRevokeAt!);
    await this.notify(owners.map((owner) => NoticeFactory.keysRevoked(owner, service)), tx);
  }

  // ---------- Los mails, desde un job ----------

  // De a uno, hasta que no quede ninguno para mandar ahora
  async sendPendingEmails(): Promise<void> {
    let next = await this.notifications.claimNextEmail(minutesFromNow(2));
    while (next) {
      await this.deliver(next);
      next = await this.notifications.claimNextEmail(minutesFromNow(2));
    }
  }

  private async deliver(notification: Notification): Promise<void> {
    const { _id, userId } = notification;
    const attempts = notification.email!.attempts;

    try {
      const user = await this.users.findById(userId);
      if (!user) throw new Error('La cuenta ya no existe');

      await this.emails.sendNotification(user.email, notification);
      await this.notifications.markEmailSent(_id);
    } catch (error) {
      logger.error({ err: error, notificationId: _id, attempts }, 'No se pudo enviar el mail')

      if (attempts >= EMAIL_MAX_ATTEMPTS) await this.notifications.markEmailFailed(_id);
      else await this.notifications.retryEmailAt(_id, minutesFromNow(2 ** attempts)); // 2, 4, 8, 16 minutos
    }
  }
}
