import { Schema, model, Document, Types } from 'mongoose';

export const NOTIFICATION_TYPES = [
  'welcome',
  'low_credits',
  'rate_limit',
  'service_disabled',
  'keys_revoked',
  'password_changed',
] as const;

export interface INotification extends Document {
  userId: Types.ObjectId;
  type: (typeof NOTIFICATION_TYPES)[number];
  title: string;
  body: string;
  read: boolean;
  email?: {
    status: 'pending' | 'sent' | 'failed';
    attempts: number;
    nextAttemptAt: Date;
  };
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true }, // para quién
    type: { type: String, enum: NOTIFICATION_TYPES, required: true },
    title: { type: String, required: true }, // el texto se guarda ya escrito:
    body: { type: String, required: true }, // cuenta lo que pasaba en ese momento
    read: { type: Boolean, default: false },
    email: {
      type: new Schema(
        {
          status: { type: String, enum: ['pending', 'sent', 'failed'], default: 'pending' },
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
  { partialFilterExpression: { 'email.status': 'pending' } }
);

export const NotificationModel = model<INotification>('Notification', NotificationSchema);