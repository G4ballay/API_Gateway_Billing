import { CreditPack, PackInput, PublicPack } from '../../domain/credit-pack.js';
import { isId } from '../../utils/id.utils.js';
import { ICreditPackRepository } from '../interfaces/credit-pack.repository.interface.js';
import { Updated } from '../interfaces/service.repository.interface.js';
import { Transaction } from '../interfaces/transaction.interface.js';
import { CreditPackModel } from './models/credit-pack.model.js';
import { toPlain } from './to-plain.js';

export class CreditPackMongoRepository implements ICreditPackRepository {
  async findAll(): Promise<CreditPack[]> {
    return (await CreditPackModel.find().sort({ amount: 1 })).map((doc) => toPlain<CreditPack>(doc));
  }

  async findEnabled(): Promise<PublicPack[]> {
    const docs = await CreditPackModel.find({ enabled: true }).select('name credits amount').sort({ amount: 1 });
    return docs.map((doc) => toPlain<PublicPack>(doc));
  }

  async findEnabledById(id: string): Promise<CreditPack | null> {
    const doc = isId(id) ? await CreditPackModel.findOne({ _id: id, enabled: true }) : null;
    return doc && toPlain<CreditPack>(doc);
  }

  async create(pack: PackInput, tx: Transaction): Promise<CreditPack> {
    return toPlain<CreditPack>(await new CreditPackModel(pack).save({ session: tx }));
  }

  async update(
    id: string,
    values: Partial<CreditPack>,
    tx: Transaction,
    onlyIf: { enabled?: boolean } = {}
  ): Promise<Updated<CreditPack> | null> {
    const doc = isId(id) ? await CreditPackModel.findOne({ _id: id, ...onlyIf }).session(tx) : null;
    if (!doc) return null;

    const before = toPlain<CreditPack>(doc);
    await doc.set(values).save({ session: tx }); // si no cambió nada, no escribe
    return { before, after: toPlain<CreditPack>(doc) };
  }
}
