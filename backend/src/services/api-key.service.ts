import { ApiKey } from '../domain/api-key.js';
import { Service } from '../domain/service.js';
import { ApiKeyStatus } from '../enums/api-key-status.enum.js';
import { ForbiddenError, InvalidOperationError, NotFoundError, UnauthorizedError } from '../errors/domain.errors.js';
import { repositories } from '../factories/repository.factory.js';
import { generateApiKey, hashApiKey } from '../utils/api-key.utils.js';
import { NotificationService } from './notification.service.js';

export class ApiKeyService {
  constructor(
    private readonly apiKeys = repositories.apiKey,
    private readonly services = repositories.service,
    private readonly runInTransaction = repositories.runInTransaction,
    private readonly notifications = new NotificationService()
  ) {}

  async create(userId: string, name: string, serviceSlug: string): Promise<{ apiKey: string; key: ApiKey }> {
    const service = await this.services.findBySlug(serviceSlug);
    if (!service?.enabled) throw new InvalidOperationError('Elegí un servicio válido');

    const { apiKey, keyPrefix, keyHash } = generateApiKey();
    const key = await this.apiKeys.create({ userId, name, serviceSlug: service.slug, keyPrefix, keyHash });

    return { apiKey, key }; // apiKey: única vez que sale completa
  }

  async list(userId: string): Promise<(ApiKey & { revokesAt: Date | null })[]> {
    const keys = await this.apiKeys.findByUser(userId);

    // Servicios deshabilitados que todavía tienen un plazo corriendo
    const closing = await this.services.findClosing();
    const deadlines = new Map(closing.map((service) => [service.slug, service.keysRevokeAt]));

    return keys.map((key) => ({
      ...key,
      revokesAt: key.status === ApiKeyStatus.ACTIVE ? deadlines.get(key.serviceSlug) ?? null : null,
    }));
  }

  async revoke(userId: string, id: string): Promise<void> {
    const revoked = await this.apiKeys.revoke(id, userId);
    if (!revoked) throw new NotFoundError('API Key no encontrada');
  }

  // La usa el gateway: devuelve la clave y su servicio, o lanza el motivo del rechazo
  async authenticate(apiKey: string, slug: string): Promise<{ key: ApiKey; service: Service }> {
    const key = await this.apiKeys.findActiveByHash(hashApiKey(apiKey));
    if (!key) throw new UnauthorizedError('API Key inválida o revocada');
    if (key.serviceSlug !== slug) throw new ForbiddenError('Esta API Key no sirve para este servicio');

    const service = await this.services.findBySlug(slug);
    if (!service?.acceptsCalls()) throw new NotFoundError('Servicio no disponible');

    return { key, service };
  }

  // Revoca las claves de los servicios deshabilitados cuyo plazo ya venció
  async revokeExpired(): Promise<void> {
    for (const service of await this.services.findExpired()) {
      await this.runInTransaction(async (tx) => {
        await this.notifications.notifyKeysRevoked(service, tx);
        // Solo las creadas antes del plazo: si lo rehabilitan justo ahora, las nuevas no se tocan
        await this.apiKeys.revokeByService(service.slug, tx, service.keysRevokeAt!);
      });
    }
  }
}
