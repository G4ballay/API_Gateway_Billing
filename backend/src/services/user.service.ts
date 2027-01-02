import { Profile, PublicUser } from '../domain/user.js';
import { ForbiddenError, NotFoundError } from '../errors/domain.errors.js';
import { repositories } from '../factories/repository.factory.js';

export class UserService {
  constructor(private readonly users = repositories.user) {}

  async getProfile(userId: string): Promise<PublicUser> {
    const user = await this.users.findPublic(userId);
    if (!user) throw new NotFoundError('Usuario no encontrado');
    return user;
  }

  async updateProfile(
    userId: string,
    profile: Profile & { email: string },
    currentPassword: string
  ): Promise<PublicUser> {
    const user = await this.users.findById(userId);
    if (!user) throw new NotFoundError('Usuario no encontrado');

    // El email es la llave de la cuenta: cambiarlo exige la contraseña
    if (profile.email !== user.email && !(await user.comparePassword(currentPassword))) {
      throw new ForbiddenError('La contraseña actual no es correcta');
    }

    await this.users.updateProfile(userId, profile);
    return this.getProfile(userId); // sin passwordHash
  }
}
