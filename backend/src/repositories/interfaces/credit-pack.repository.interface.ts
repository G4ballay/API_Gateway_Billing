import { CreditPack, PackInput, PublicPack } from '../../domain/credit-pack.js';
import { Updated } from './service.repository.interface.js';
import { Transaction } from './transaction.interface.js';

export interface ICreditPackRepository {
  findAll(): Promise<CreditPack[]>;
  findEnabled(): Promise<PublicPack[]>;
  findEnabledById(id: string): Promise<CreditPack | null>;
  create(pack: PackInput, tx: Transaction): Promise<CreditPack>;
  update(
    id: string,
    values: Partial<CreditPack>,
    tx: Transaction,
    onlyIf?: { enabled: boolean }
  ): Promise<Updated<CreditPack> | null>;
}
