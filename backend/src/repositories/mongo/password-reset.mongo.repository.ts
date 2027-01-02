import { PasswordReset } from '../../domain/password-reset.js';
import { IPasswordResetRepository } from '../interfaces/password-reset.repository.interface.js';
import { Transaction } from '../interfaces/transaction.interface.js';
import { duplicatedField } from './duplicate-key.js';
import { PasswordResetModel } from './models/password-reset.model.js';
import { toPlain } from './to-plain.js';

export class PasswordResetMongoRepository implements IPasswordResetRepository {
  async replace({ userId, ...values }: PasswordReset, olderThan: Date): Promise<boolean> {
    try {
      await PasswordResetModel.updateOne(
        { userId, requestedAt: { $lte: olderThan } },
        { $set: values },
        { upsert: true }
      );
      return true;
    } catch (error) {
      // Hay uno más nuevo: no lo encontró, quiso crear otro, y el índice único lo frenó
      if (duplicatedField(error) !== null) return false;
      throw error;
    }
  }

  async consume(tokenHash: string, tx: Transaction): Promise<PasswordReset | null> {
    const doc = await PasswordResetModel.findOneAndDelete(
      { tokenHash, expiresAt: { $gt: new Date() } },
      { session: tx }
    );
    return doc && toPlain<PasswordReset>(doc);
  }
}
