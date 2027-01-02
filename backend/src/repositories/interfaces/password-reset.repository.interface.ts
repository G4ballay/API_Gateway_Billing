import { PasswordReset } from '../../domain/password-reset.js';
import { Transaction } from './transaction.interface.js';

export interface IPasswordResetRepository {
  // Reemplaza el link anterior. Devuelve false si el anterior se pidió después de olderThan
  replace(reset: PasswordReset, olderThan: Date): Promise<boolean>;
  // Lo busca y lo borra en un solo paso: de dos pedidos con el mismo link, uno solo lo encuentra
  consume(tokenHash: string, tx: Transaction): Promise<PasswordReset | null>;
}
