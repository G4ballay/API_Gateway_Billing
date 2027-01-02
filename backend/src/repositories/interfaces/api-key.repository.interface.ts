import { ApiKey, KeyOwner } from '../../domain/api-key.js';
import { Transaction } from './transaction.interface.js';

export interface NewApiKey {
  userId: string;
  name: string;
  serviceSlug: string;
  keyPrefix: string;
  keyHash: string;
}

export interface IApiKeyRepository {
  create(key: NewApiKey): Promise<ApiKey>;
  findByUser(userId: string): Promise<ApiKey[]>;
  findActiveByHash(keyHash: string): Promise<ApiKey | null>;
  revoke(id: string, userId: string): Promise<boolean>;

  // createdBefore: solo las claves creadas antes de esa fecha
  findActiveOwners(serviceSlug: string, tx: Transaction, createdBefore?: Date): Promise<KeyOwner[]>;
  revokeByService(serviceSlug: string, tx: Transaction, createdBefore: Date): Promise<void>;
}
