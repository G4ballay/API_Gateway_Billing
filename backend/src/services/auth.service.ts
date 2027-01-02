import bcrypt from 'bcryptjs';
import { Admin } from '../domain/admin-action.js';
import { User } from '../domain/user.js';
import { Role } from '../enums/role.enum.js';
import { ForbiddenError, UnauthorizedError } from '../errors/domain.errors.js';
import { NoticeFactory } from '../factories/notice.factory.js';
import { repositories } from '../factories/repository.factory.js';
import { NewUser } from '../repositories/interfaces/user.repository.interface.js';
import { generateToken, TokenPayload, verifyToken } from '../utils/jwt.utils.js';
import { NotificationService } from './notification.service.js';

export class AuthService {
  constructor(
    private readonly users = repositories.user,
    private readonly runInTransaction = repositories.runInTransaction,
    private readonly notifications = new NotificationService()
  ) {}

  async register({ password, ...data }: Omit<NewUser, 'passwordHash'> & { password: string }) {
    const passwordHash = await bcrypt.hash(password, 10); // lento a propósito: va antes de abrir la transacción

    // La cuenta y su bienvenida se guardan juntas, o no se guarda ninguna
    const user = await this.runInTransaction(async (tx) => {
      const newUser = await this.users.create({ ...data, passwordHash }, tx);
      await this.notifications.notify([NoticeFactory.welcome(newUser._id, newUser.creditsBalance)], tx);
      return newUser;
    });
    return this.openSession(user);
  }

  async login(email: string, password: string) {
    const user = await this.users.findByEmail(email);

    // El mismo mensaje en los dos casos, para no revelar qué emails tienen cuenta
    if (!user || !(await user.comparePassword(password))) {
      throw new UnauthorizedError('Credenciales inválidas');
    }
    return this.openSession(user);
  }

  // El token está bien firmado, no venció, y la contraseña no cambió desde que se emitió
  async checkSession(token: string): Promise<TokenPayload & { exp: number }> {
    const expired = new UnauthorizedError('La sesión no es válida o venció');

    let payload;
    try {
      payload = verifyToken(token);
    } catch {
      throw expired;
    }

    const user = await this.users.findById(payload.userId);
    if (!user || user.sessionVersion !== payload.sessionVersion) throw expired;
    return payload;
  }

  // Se consulta la base en cada pedido: el rol puede cambiar antes de que venza el token
  async checkAdmin(userId: string, tokenRole: Role): Promise<Admin> {
    const user = await this.users.findById(userId);
    if (user?.role !== Role.ADMIN) throw new ForbiddenError('Necesitás ser administrador');
    if (tokenRole !== Role.ADMIN) throw new UnauthorizedError('Volvé a iniciar sesión para administrar');
    return { id: user._id, email: user.email };
  }

  // Lo que recibe el panel al entrar, sea por registro o por login
  private openSession({ _id, email, role, sessionVersion, creditsBalance }: User) {
    return {
      token: generateToken({ userId: _id, email, role, sessionVersion }),
      user: { id: _id, email, creditsBalance },
    };
  }
}
