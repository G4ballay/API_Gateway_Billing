import { Schema, model, Document, Types } from 'mongoose';

export interface IPayment extends Document {
  userId: Types.ObjectId;
  packId: string;
  credits: number;
  amount: number;
  status: 'pending' | 'approved' | 'rejected' | 'expired';
  orderId?: string;
  createdAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    packId: { type: String, required: true },
    credits: { type: Number, required: true }, // copiados del pack al momento de comprar
    amount: { type: Number, required: true }, // en centavos
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'expired'],
      default: 'pending',
    },
    orderId: { type: String, index: true }, // el id de la order en Mercado Pago
  },
  { timestamps: true }
);

PaymentSchema.index({ status: 1, createdAt: 1 });

PaymentSchema.index(
  { updatedAt: 1 }, // updatedAt cambia cuando el pago pasa a expired
  {
    expireAfterSeconds: process.env.EXPIRED_KEEP_DAYS ? parseInt(process.env.EXPIRED_KEEP_DAYS) * 24 * 60 * 60 : undefined,
    partialFilterExpression: { status: 'expired' },
  }
);

export const PaymentModel = model<IPayment>('Payment', PaymentSchema);