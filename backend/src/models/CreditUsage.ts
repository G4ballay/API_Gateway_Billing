import { Schema, model, Document, Types } from 'mongoose';

export interface ICreditUsage extends Document {
  userId: Types.ObjectId;
  apiKeyId: Types.ObjectId;
  serviceSlug: string;
  credits: number;
  status: 'pending' | 'charged' | 'refunded';
  createdAt: Date;
}

const CreditUsageSchema = new Schema<ICreditUsage>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true }, // quién
    apiKeyId: { type: Schema.Types.ObjectId, ref: 'ApiKey', required: true }, // con qué clave
    serviceSlug: { type: String, required: true }, // dónde
    credits: { type: Number, required: true }, // cuánto, copiado del precio de ese momento
    status: {
      type: String,
      enum: ['pending', 'charged', 'refunded'],
      default: 'pending', // cobrado, pero todavía no se sabe cómo terminó
    },
  },
  { timestamps: true } // cuándo: createdAt
);

// Para "los últimos gastos de este usuario"
CreditUsageSchema.index({ userId: 1, _id: -1 });
// Para la limpieza: solo guarda los pending, que son siempre muy pocos
CreditUsageSchema.index({ createdAt: 1 }, { partialFilterExpression: { status: 'pending' } });

export const CreditUsageModel = model<ICreditUsage>('CreditUsage', CreditUsageSchema);