import { EMAIL_MAX_ATTEMPTS } from '../config/email.js';
import { EMAIL_EVERY_MS } from '../config/jobs.js';
import { INotification, NotificationModel } from '../repositories/mongo/models/notification.model.js';
import { UserModel } from '../repositories/mongo/models/user.model.js';
import { sendNotificationEmail } from '../services/email.service.js';
import { startJob } from '../utils/job.utils.js';

const inMinutes = (minutes: number): Date => new Date(Date.now() + minutes * 60_000);

// Toma el próximo pendiente y lo reserva 2 minutos, para que nadie más lo mande mientras tanto
const claimNext = () =>
  NotificationModel.findOneAndUpdate(
    { 'email.status': 'pending', 'email.nextAttemptAt': { $lte: new Date() } },
    { $inc: { 'email.attempts': 1 }, $set: { 'email.nextAttemptAt': inMinutes(2) } },
    { returnDocument: 'after' }
  );

const deliver = async (notification: INotification): Promise<void> => {
  const { _id, userId, email } = notification;
  const attempts = email!.attempts;

  try {
    const user = await UserModel.findById(userId).select('email');
    if (!user) throw new Error('La cuenta ya no existe');

    await sendNotificationEmail(user.email, notification);
    await NotificationModel.updateOne({ _id }, { $set: { 'email.status': 'sent' } });
  } catch (error) {
    console.error(`Mail ${_id}, intento ${attempts}:`, error instanceof Error ? error.message : error);

    await NotificationModel.updateOne(
      { _id },
      attempts >= EMAIL_MAX_ATTEMPTS
        ? { $set: { 'email.status': 'failed' } }
        : { $set: { 'email.nextAttemptAt': inMinutes(2 ** attempts) } } // 2, 4, 8, 16 minutos
    );
  }
};

// De a uno, hasta que no quede ninguno para mandar ahora
export const sendPendingEmails = async (): Promise<void> => {
  let next = await claimNext();
  while (next) {
    await deliver(next);
    next = await claimNext();
  }
};

export const startEmailSender = (): void => startJob('Envío de mails', EMAIL_EVERY_MS, sendPendingEmails);