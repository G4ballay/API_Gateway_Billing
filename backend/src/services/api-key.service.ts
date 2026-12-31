import mongoose, { isValidObjectId } from 'mongoose';
import { AppError } from '../errors/domain.errors.js';
import { ApiKeyModel } from '../repositories/mongo/models/api-key.model.js';
import { ServiceModel } from '../repositories/mongo/models/service.model.js';
import { generateApiKey, hashApiKey } from '../utils/api-key.utils.js';
import { notifyKeysRevoked } from '../factories/notice.factory.js';

export const createKey = async (userId: string, name: string, serviceSlug: string) => {
  const service = await ServiceModel.findOne({ slug: serviceSlug, enabled: true });
  if (!service) throw new AppError(400, 'Elegí un servicio válido');

  const { apiKey, keyPrefix, keyHash } = generateApiKey();
  const key = await ApiKeyModel.create({ userId, name, serviceSlug: service.slug, keyPrefix, keyHash });

  return { apiKey, key }; // apiKey: única vez que sale completa
};

export const listKeys = async (userId: string) => {
  const keys = await ApiKeyModel.find({ userId })
    .select('name serviceSlug keyPrefix status rateLimitPerMin createdAt')
    .sort({ createdAt: -1 });

  // Servicios deshabilitados que todavía tienen un plazo corriendo
  const closing = await ServiceModel.find({ enabled: false, keysRevokeAt: { $ne: null } })
    .select('slug keysRevokeAt');
  const deadlines = new Map(closing.map((service) => [service.slug, service.keysRevokeAt]));

  return keys.map((key) => ({
    ...key.toObject(),
    revokesAt: key.status === 'active' ? deadlines.get(key.serviceSlug) ?? null : null,
  }));
};

export const revokeKey = async (userId: string, id: string): Promise<void> => {
  // Se busca por id Y por dueño en la misma consulta
  const key = isValidObjectId(id)
    ? await ApiKeyModel.findOneAndUpdate({ _id: id, userId }, { status: 'revoked' })
    : null;

  if (!key) throw new AppError(404, 'API Key no encontrada');
};

// La usa el gateway: devuelve la clave y su servicio, o lanza el motivo del rechazo
export const authenticateKey = async (apiKey: string, slug: string) => {
  const key = await ApiKeyModel.findOne({ keyHash: hashApiKey(apiKey), status: 'active' });
  if (!key) throw new AppError(401, 'API Key inválida o revocada');
  if (key.serviceSlug !== slug) throw new AppError(403, 'Esta API Key no sirve para este servicio');

  // Habilitado, o deshabilitado pero todavía dentro del plazo
  const service = await ServiceModel.findOne({
    slug: key.serviceSlug,
    $or: [{ enabled: true }, { keysRevokeAt: { $gt: new Date() } }],
  });
  if (!service) throw new AppError(404, 'Servicio no disponible');

  return { key, service };
};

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