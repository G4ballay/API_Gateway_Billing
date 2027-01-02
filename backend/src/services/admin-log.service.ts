import { Admin, AdminAction, changesBetween } from '../domain/admin-action.js';
import { Page } from '../domain/page.js';
import { AdminActionType, AdminEntity } from '../enums/admin-action.enum.js';
import { repositories } from '../factories/repository.factory.js';
import { Transaction } from '../repositories/interfaces/transaction.interface.js';

interface Entry<T> {
  admin: Admin;
  action: AdminActionType;
  entity: AdminEntity;
  before: T | null; // null cuando es un alta
  after: T;
  values: Partial<T>; // lo que se pidió cambiar
}

export class AdminLogService {
  constructor(private readonly adminActions = repositories.adminAction) {}

  // Va siempre en la misma transacción que el cambio que anota
  async record<T extends { _id: string; name: string }>(entry: Entry<T>, tx: Transaction): Promise<void> {
    const { admin, action, entity, before, after, values } = entry;
    const changes = changesBetween(before, values);
    if (changes.length === 0) return; // apretó Guardar sin tocar nada

    await this.adminActions.create(
      {
        adminId: admin.id,
        adminEmail: admin.email,
        action,
        entity,
        entityId: after._id,
        entityName: after.name,
        changes,
      },
      tx
    );
  }

  list(page: number): Promise<Page<AdminAction>> {
    return this.adminActions.findPage(page);
  }
}
