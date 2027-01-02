import { Schema, model } from 'mongoose';
import { EmailStatus } from '../../../enums/email-status.enum.js';
import { NotificationType } from '../../../enums/notification-type.enum.js';

const NotificationSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true }, // para quién
    type: { type: String, enum: Object.values(NotificationType), required: true },
    title: { type: String, required: true }, // el texto se guarda ya escrito:
    body: { type: String, required: true }, // cuenta lo que pasaba en ese momento
    read: { type: Boolean, default: false },
    email: {
      type: new Schema(
        {
          status: { type: String, enum: Object.values(EmailStatus), default: EmailStatus.PENDING },
          attempts: { type: Number, default: 0 },
          nextAttemptAt: { type: Date, default: Date.now },
        },
        { _id: false }
      ),
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// Para la lista de la campanita, de la más nueva a la más vieja
NotificationSchema.index({ userId: 1, _id: -1 });
// Para el contador: solo guarda las no leídas, que son pocas
NotificationSchema.index({ userId: 1 }, { partialFilterExpression: { read: false } });
// Para el job de mails: solo guarda los pendientes
NotificationSchema.index(
  { 'email.nextAttemptAt': 1 },
  { partialFilterExpression: { 'email.status': EmailStatus.PENDING } }
);

export const NotificationModel = model('Notification', NotificationSchema);
