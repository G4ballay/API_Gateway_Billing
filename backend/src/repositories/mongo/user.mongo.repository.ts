import { Data } from '../../domain/data.js';
import { Profile, PublicUser, User } from '../../domain/user.js';
import { Role } from '../../enums/role.enum.js';
import { ConflictError } from '../../errors/domain.errors.js';
import { IUserRepository, NewUser } from '../interfaces/user.repository.interface.js';
import { Transaction } from '../interfaces/transaction.interface.js';
import { duplicatedField } from './duplicate-key.js';
import { UserModel } from './models/user.model.js';
import { toPlain } from './to-plain.js';

const PUBLIC_FIELDS = 'email username firstName lastName dni creditsBalance role updatedAt';

type UserDoc = InstanceType<typeof UserModel>;

export class UserMongoRepository implements IUserRepository {
  private toDomain(doc: UserDoc | null): User | null {
    return doc && new User(toPlain<Data<User>>(doc));
  }

  // Traduce el error de MongoDB a uno nuestro: los servicios no conocen el código 11000
  private toConflict(error: unknown): unknown {
    const field = duplicatedField(error);
    if (field === null) return error;
    return new ConflictError(
      field === 'username' ? 'Ese nombre de usuario ya está en uso' : 'Ya existe una cuenta con ese email'
    );
  }

  async findById(id: string): Promise<User | null> {
    return this.toDomain(await UserModel.findById(id));
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.toDomain(await UserModel.findOne({ email }));
  }

  async findPublic(id: string): Promise<PublicUser | null> {
    const doc = await UserModel.findById(id).select(PUBLIC_FIELDS);
    return doc && toPlain<PublicUser>(doc);
  }

  async create(user: NewUser, tx: Transaction): Promise<User> {
    try {
      const doc = await new UserModel(user).save({ session: tx });
      return new User(toPlain<Data<User>>(doc));
    } catch (error) {
      throw this.toConflict(error);
    }
  }

  async updateProfile(id: string, profile: Profile & { email: string }): Promise<void> {
    const doc = await UserModel.findById(id);
    if (!doc) return;

    doc.set(profile);
    try {
      await doc.save(); // escribe solo los campos que cambiaron
    } catch (error) {
      throw this.toConflict(error);
    }
  }

  async changePassword(
    account: { _id?: string; email: string; role: Role },
    passwordHash: string,
    tx: Transaction
  ): Promise<User | null> {
    const doc = await UserModel.findOneAndUpdate(
      account,
      { $set: { passwordHash }, $inc: { sessionVersion: 1 } }, // el número deja afuera a los JWT anteriores
      { session: tx }
    );
    return this.toDomain(doc);
  }

  async spendCredits(id: string, credits: number, tx: Transaction): Promise<number | null> {
    const doc = await UserModel.findOneAndUpdate(
      { _id: id, creditsBalance: { $gte: credits } },
      { $inc: { creditsBalance: -credits } },
      { session: tx, returnDocument: 'after', timestamps: false } // cobrar no es modificar el perfil
    );
    return doc && doc.creditsBalance;
  }

  async refundCredits(id: string, credits: number, tx: Transaction): Promise<void> {
    await UserModel.updateOne(
      { _id: id },
      { $inc: { creditsBalance: credits } },
      { session: tx, timestamps: false }
    );
  }

  async topUpCredits(id: string, credits: number, tx: Transaction): Promise<boolean> {
    const result = await UserModel.updateOne(
      { _id: id },
      { $inc: { creditsBalance: credits }, $set: { lowCreditsNotified: false } },
      { session: tx, timestamps: false }
    );
    return result.matchedCount === 1;
  }

  async markLowCredits(id: string, limit: number, tx: Transaction): Promise<number | null> {
    // Marca y pregunta a la vez: de varios pedidos simultáneos, uno solo encuentra la marca sin poner
    const doc = await UserModel.findOneAndUpdate(
      { _id: id, creditsBalance: { $lte: limit }, lowCreditsNotified: { $ne: true } },
      { $set: { lowCreditsNotified: true } },
      { session: tx, returnDocument: 'after', timestamps: false }
    );
    return doc && doc.creditsBalance;
  }
}
