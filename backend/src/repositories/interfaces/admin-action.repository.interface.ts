import { AdminAction, NewAdminAction } from '../../domain/admin-action.js';
import { Page } from '../../domain/page.js';
import { Transaction } from './transaction.interface.js';

export interface IAdminActionRepository {
  create(action: NewAdminAction, tx: Transaction): Promise<void>;
  findPage(page: number): Promise<Page<AdminAction>>;
}
