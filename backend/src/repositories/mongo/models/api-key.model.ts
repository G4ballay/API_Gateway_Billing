import { Schema, model } from 'mongoose';
import { ApiKeyStatus } from '../../../enums/api-key-status.enum.js';

const ApiKeySchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true, // el panel lista por usuario
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    serviceSlug: {
      type: String,
      required: true, // cada clave sirve para un solo servicio
    },
    keyPrefix: {
      type: String,
      required: true,
    },
    keyHash: {
      type: String,
      required: true,
      unique: true, // el gateway va a buscar por este campo
      select: false, // no sale en las consultas salvo que lo pidas
    },
    status: {
      type: String,
      enum: Object.values(ApiKeyStatus),
      default: ApiKeyStatus.ACTIVE,
    },
    rateLimitPerMin: {
      type: Number,
      default: process.env.RATE_LIMIT_PER_MIN ? Number(process.env.RATE_LIMIT_PER_MIN) : 60,
    },
  },
  { timestamps: true }
);

// Para revocar todas las claves activas de un servicio
ApiKeySchema.index({ serviceSlug: 1, status: 1 });

export const ApiKeyModel = model('ApiKey', ApiKeySchema);
