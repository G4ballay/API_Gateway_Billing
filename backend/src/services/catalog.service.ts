import { graceDeadline } from '../config/service-grace.js';
import { Admin } from '../domain/admin-action.js';
import { CreditPack, PackInput } from '../domain/credit-pack.js';
import { Service, ServiceInput } from '../domain/service.js';
import { AdminActionType, AdminEntity } from '../enums/admin-action.enum.js';
import { ConflictError, NotFoundError } from '../errors/domain.errors.js';
import { repositories } from '../factories/repository.factory.js';
import { AdminLogService } from './admin-log.service.js';
import { ApiKeyService } from './api-key.service.js';
import { NotificationService } from './notification.service.js';

export class CatalogService {
  constructor(
    private readonly services = repositories.service,
    private readonly packs = repositories.creditPack,
    private readonly runInTransaction = repositories.runInTransaction,
    private readonly adminLog = new AdminLogService(),
    private readonly apiKeys = new ApiKeyService(),
    private readonly notifications = new NotificationService()
  ) {}

  // ---------- Lo que ve cualquier usuario ----------

  listServices() {
    return this.services.findEnabled();
  }

  listPacks() {
    return this.packs.findEnabled();
  }

  // ---------- Servicios, para el administrador ----------

  listAllServices() {
    return this.services.findAll(); // también los deshabilitados
  }

  createService(admin: Admin, values: ServiceInput & { slug: string }): Promise<Service> {
    return this.runInTransaction(async (tx) => {
      const after = await this.services.create(values, tx);
      await this.adminLog.record(
        { admin, action: AdminActionType.CREATE, entity: AdminEntity.SERVICE, before: null, after, values },
        tx
      );
      return after;
    });
  }

  async updateService(admin: Admin, id: string, values: ServiceInput): Promise<Service> {
    const service = await this.changeService(admin, AdminActionType.UPDATE, id, values);
    if (!service) throw new NotFoundError('Servicio no encontrado');
    return service;
  }

  async disableService(admin: Admin, id: string): Promise<Service> {
    const values = { enabled: false, keysRevokeAt: graceDeadline() };
    const service = await this.changeService(admin, AdminActionType.DISABLE, id, values);
    if (!service) throw new ConflictError('El servicio no existe o ya está deshabilitado');
    return service;
  }

  async enableService(admin: Admin, id: string): Promise<Service> {
    await this.apiKeys.revokeExpired(); // que las vencidas no revivan si el job todavía no pasó

    const values = { enabled: true, keysRevokeAt: null };
    const service = await this.changeService(admin, AdminActionType.ENABLE, id, values);
    if (!service) throw new ConflictError('El servicio no existe o ya está habilitado');
    return service;
  }

  // El cambio, su registro y los avisos se guardan juntos
  private changeService(admin: Admin, action: AdminActionType, id: string, values: Partial<Service>) {
    // Si ya estaba deshabilitado, no se deshabilita de nuevo: reiniciaría el plazo
    const onlyIf = values.enabled === undefined ? undefined : { enabled: !values.enabled };

    return this.runInTransaction(async (tx) => {
      const updated = await this.services.update(id, values, tx, onlyIf);
      if (!updated) return null;

      await this.adminLog.record({ admin, action, entity: AdminEntity.SERVICE, ...updated, values }, tx);
      if (action === AdminActionType.DISABLE) await this.notifications.notifyServiceDisabled(updated.after, tx);
      return updated.after;
    });
  }

  // ---------- Packs, para el administrador ----------

  listAllPacks() {
    return this.packs.findAll();
  }

  createPack(admin: Admin, values: PackInput): Promise<CreditPack> {
    return this.runInTransaction(async (tx) => {
      const after = await this.packs.create(values, tx);
      await this.adminLog.record(
        { admin, action: AdminActionType.CREATE, entity: AdminEntity.PACK, before: null, after, values },
        tx
      );
      return after;
    });
  }

  async updatePack(admin: Admin, id: string, values: PackInput): Promise<CreditPack> {
    const pack = await this.changePack(admin, AdminActionType.UPDATE, id, values);
    if (!pack) throw new NotFoundError('Pack no encontrado');
    return pack;
  }

  async setPackEnabled(admin: Admin, id: string, enabled: boolean): Promise<CreditPack> {
    const action = enabled ? AdminActionType.ENABLE : AdminActionType.DISABLE;
    const pack = await this.changePack(admin, action, id, { enabled });
    if (!pack) throw new ConflictError(`El pack no existe o ya está ${enabled ? 'habilitado' : 'deshabilitado'}`);
    return pack;
  }

  private changePack(admin: Admin, action: AdminActionType, id: string, values: Partial<CreditPack>) {
    const onlyIf = values.enabled === undefined ? undefined : { enabled: !values.enabled };

    return this.runInTransaction(async (tx) => {
      const updated = await this.packs.update(id, values, tx, onlyIf);
      if (!updated) return null;

      await this.adminLog.record({ admin, action, entity: AdminEntity.PACK, ...updated, values }, tx);
      return updated.after;
    });
  }
}
