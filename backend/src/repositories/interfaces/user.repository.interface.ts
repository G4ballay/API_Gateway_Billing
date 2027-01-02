import { Profile, PublicUser, User } from '../../domain/user.js';
import { Role } from '../../enums/role.enum.js';
import { Transaction } from './transaction.interface.js';

export interface NewUser extends Profile {
  email: string;
  passwordHash: string;
}

export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findPublic(id: string): Promise<PublicUser | null>;

  // Las dos lanzan ConflictError si el email o el nombre de usuario ya están en uso
  create(user: NewUser, tx: Transaction): Promise<User>;
  updateProfile(id: string, profile: Profile & { email: string }): Promise<void>;

  // Cambia la contraseña y cierra las sesiones, solo si la cuenta cumple todo lo pedido
  changePassword(
    account: { _id?: string; email: string; role: Role },
    passwordHash: string,
    tx: Transaction
  ): Promise<User | null>;

  // Descuenta solo si alcanza. Devuelve el saldo nuevo, o null si no alcanzaba
  spendCredits(id: string, credits: number, tx: Transaction): Promise<number | null>;
  // Devuelve lo cobrado de más
  refundCredits(id: string, credits: number, tx: Transaction): Promise<void>;
  // Suma una compra. Devuelve false si el usuario no existe
  topUpCredits(id: string, credits: number, tx: Transaction): Promise<boolean>;
  // Marca que ya se avisó. Devuelve el saldo, o null si no hacía falta avisar
  markLowCredits(id: string, limit: number, tx: Transaction): Promise<number | null>;
}
