import { AdminAction, NewAdminAction } from '../../domain/admin-action.js';
import { Page } from '../../domain/page.js';
import { IAdminActionRepository } from '../interfaces/admin-action.repository.interface.js';
import { Transaction } from '../interfaces/transaction.interface.js';
import { AdminActionModel } from './models/admin-action.model.js';
import { paginate } from './paginate.js';

export class AdminActionMongoRepository implements IAdminActionRepository {
  async create(action: NewAdminAction, tx: Transaction): Promise<void> {
    await new AdminActionModel(action).save({ session: tx });
  }

  findPage(page: number): Promise<Page<AdminAction>> {
    return paginate<AdminAction>(AdminActionModel, {}, page);
  }
}
