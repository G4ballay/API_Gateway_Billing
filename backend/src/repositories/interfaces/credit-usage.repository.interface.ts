import { Charge, CreditUsage, UsageFilter } from '../../domain/credit-usage.js';
import { Page } from '../../domain/page.js';
import { Transaction } from './transaction.interface.js';

export interface ICreditUsageRepository {
  create(charge: Charge, tx: Transaction): Promise<CreditUsage>;
  // Las dos valen solo si sigue pendiente: null o nada si ya se había resuelto
  markRefunded(id: string, tx: Transaction): Promise<CreditUsage | null>;
  markCharged(id: string): Promise<void>;
  findPendingBefore(date: Date): Promise<CreditUsage[]>;
  findPage(userId: string, filter: UsageFilter, page: number): Promise<Page<CreditUsage>>;
}
