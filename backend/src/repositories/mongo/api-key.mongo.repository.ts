import { ApiKey, KeyOwner } from '../../domain/api-key.js';
import { ApiKeyStatus } from '../../enums/api-key-status.enum.js';
import { isId } from '../../utils/id.utils.js';
import { IApiKeyRepository, NewApiKey } from '../interfaces/api-key.repository.interface.js';
import { Transaction } from '../interfaces/transaction.interface.js';
import { ApiKeyModel } from './models/api-key.model.js';
import { toPlain } from './to-plain.js';

// Las claves activas de un servicio; con fecha, solo las creadas antes
const activeIn = (serviceSlug: string, createdBefore?: Date) => ({
  serviceSlug,
  status: ApiKeyStatus.ACTIVE,
  ...(createdBefore && { createdAt: { $lt: createdBefore } }),
});

export class ApiKeyMongoRepository implements IApiKeyRepository {
  async create(key: NewApiKey): Promise<ApiKey> {
    return toPlain<ApiKey>(await new ApiKeyModel(key).save());
  }

  async findByUser(userId: string): Promise<ApiKey[]> {
    const docs = await ApiKeyModel.find({ userId })
      .select('name serviceSlug keyPrefix status rateLimitPerMin createdAt')
      .sort({ createdAt: -1 });
    return docs.map((doc) => toPlain<ApiKey>(doc));
  }

  async findActiveByHash(keyHash: string): Promise<ApiKey | null> {
    const doc = await ApiKeyModel.findOne({ keyHash, status: ApiKeyStatus.ACTIVE });
    return doc && toPlain<ApiKey>(doc);
  }

  async revoke(id: string, userId: string): Promise<boolean> {
    if (!isId(id)) return false;
    // Se busca por id Y por dueño en la misma consulta
    const doc = await ApiKeyModel.findOneAndUpdate({ _id: id, userId }, { status: ApiKeyStatus.REVOKED });
    return doc !== null;
  }

  async findActiveOwners(serviceSlug: string, tx: Transaction, createdBefore?: Date): Promise<KeyOwner[]> {
    // Junta las claves por dueño: una sola fila por usuario, aunque tenga varias
    const rows = await ApiKeyModel.aggregate([
      { $match: activeIn(serviceSlug, createdBefore) },
      { $group: { _id: '$userId', names: { $push: '$name' } } },
    ]).session(tx);
    return rows.map(({ _id, names }) => ({ userId: String(_id), names }));
  }

  async revokeByService(serviceSlug: string, tx: Transaction, createdBefore: Date): Promise<void> {
    await ApiKeyModel.updateMany(
      activeIn(serviceSlug, createdBefore),
      { $set: { status: ApiKeyStatus.REVOKED } },
      { session: tx }
    );
  }
}
