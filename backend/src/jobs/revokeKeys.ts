import mongoose from 'mongoose';
import { KEY_REVOCATION_EVERY_MS } from '../config/jobs.js';
import { ApiKeyModel } from '../models/ApiKey.js';
import { ServiceModel } from '../models/Service.js';
import { notifyKeysRevoked } from '../utils/notice.js';
import { startJob } from '../utils/startJob.js';

// Revoca las claves de los servicios deshabilitados cuyo plazo ya venció
export const revokeExpiredKeys = async (): Promise<void> => {
  const expired = await ServiceModel.find({ enabled: false, keysRevokeAt: { $lte: new Date() } });

  for (const service of expired) {
    // Solo las creadas antes del plazo: si lo rehabilitan justo ahora, las nuevas no se tocan
    const filter = {
      serviceSlug: service.slug,
      status: 'active' as const,
      createdAt: { $lt: service.keysRevokeAt! },
    };

    await mongoose.connection.transaction(async (session) => {
      await notifyKeysRevoked(service, filter, session);
      await ApiKeyModel.updateMany(filter, { $set: { status: 'revoked' } }, { session });
    });
  }
};

export const startKeyRevocation = (): void =>
  startJob('Revocación de claves', KEY_REVOCATION_EVERY_MS, revokeExpiredKeys);