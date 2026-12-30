import { ApiKeyModel } from '../models/ApiKey.js';
import { ServiceModel } from '../models/Service.js';

const EVERY_MS = 60_000;

// Revoca las claves de los servicios deshabilitados cuyo plazo ya venció
export const revokeExpiredKeys = async (): Promise<void> => {
  const expired = await ServiceModel.find({ enabled: false, keysRevokeAt: { $lte: new Date() } });

  for (const { slug, keysRevokeAt } of expired) {
    const { modifiedCount } = await ApiKeyModel.updateMany(
      // Solo las creadas antes del plazo: si lo rehabilitan justo ahora, las nuevas no se tocan
      { serviceSlug: slug, status: 'active', createdAt: { $lt: keysRevokeAt } },
      { $set: { status: 'revoked' } }
    );
    if (modifiedCount > 0) console.log(`Servicio ${slug}: ${modifiedCount} claves revocadas por vencimiento`);
  }
};

// Corre al arrancar y después cada minuto
export const startKeyRevocation = (): void => {
  const run = async (): Promise<void> => {
    try {
      await revokeExpiredKeys();
    } catch (error) {
      console.error('Revocación de claves:', error instanceof Error ? error.message : error);
    }
    setTimeout(run, EVERY_MS); // recién al terminar, para que dos vueltas no se pisen
  };

  void run();
};