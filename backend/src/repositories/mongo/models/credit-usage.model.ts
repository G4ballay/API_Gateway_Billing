import { Schema, model } from 'mongoose';
import { UsageStatus } from '../../../enums/usage-status.enum.js';

const CreditUsageSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true }, // quién
    apiKeyId: { type: Schema.Types.ObjectId, ref: 'ApiKey', required: true }, // con qué clave
    serviceSlug: { type: String, required: true }, // dónde
    credits: { type: Number, required: true }, // cuánto, copiado del precio de ese momento
    status: {
      type: String,
      enum: Object.values(UsageStatus),
      default: UsageStatus.PENDING,
    },
  },
  { timestamps: true } // cuándo: createdAt
);

// Para "los últimos gastos de este usuario"
CreditUsageSchema.index({ userId: 1, _id: -1 });
// Para la limpieza: solo guarda los pending, que son siempre muy pocos
CreditUsageSchema.index({ createdAt: 1 }, { partialFilterExpression: { status: UsageStatus.PENDING } });

export const CreditUsageModel = model('CreditUsage', CreditUsageSchema);
