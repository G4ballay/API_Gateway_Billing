import { Charge, CreditUsage, UsageFilter } from '../../domain/credit-usage.js';
import { Page } from '../../domain/page.js';
import { UsageStatus } from '../../enums/usage-status.enum.js';
import { ICreditUsageRepository } from '../interfaces/credit-usage.repository.interface.js';
import { Transaction } from '../interfaces/transaction.interface.js';
import { CreditUsageModel } from './models/credit-usage.model.js';
import { paginate } from './paginate.js';
import { toPlain } from './to-plain.js';

export class CreditUsageMongoRepository implements ICreditUsageRepository {
  async create(charge: Charge, tx: Transaction): Promise<CreditUsage> {
    return toPlain<CreditUsage>(await new CreditUsageModel(charge).save({ session: tx }));
  }

  async markRefunded(id: string, tx: Transaction): Promise<CreditUsage | null> {
    const doc = await CreditUsageModel.findOneAndUpdate(
      { _id: id, status: UsageStatus.PENDING },
      { $set: { status: UsageStatus.REFUNDED } },
      { session: tx }
    );
    return doc && toPlain<CreditUsage>(doc);
  }

  async markCharged(id: string): Promise<void> {
    await CreditUsageModel.updateOne(
      { _id: id, status: UsageStatus.PENDING },
      { $set: { status: UsageStatus.CHARGED } }
    );
  }

  async findPendingBefore(date: Date): Promise<CreditUsage[]> {
    const docs = await CreditUsageModel.find({ status: UsageStatus.PENDING, createdAt: { $lt: date } });
    return docs.map((doc) => toPlain<CreditUsage>(doc));
  }

  findPage(userId: string, filter: UsageFilter, page: number): Promise<Page<CreditUsage>> {
    const { from, to, ...exact } = filter;
    const query = {
      ...exact,
      ...(from && to && { createdAt: { $gte: from, $lt: to } }), // incluye el inicio, no el final
      userId, // al final: cada uno ve solo lo suyo
    };
    return paginate<CreditUsage>(CreditUsageModel, query, page, 'serviceSlug apiKeyId credits status createdAt');
  }
}
