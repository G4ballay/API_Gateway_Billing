import bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'crypto';
import { RESET_COOLDOWN_MS, RESET_TTL_MINUTES } from '../config/passwords.js';
import { AdminActionType, AdminEntity } from '../enums/admin-action.enum.js';
import { Role } from '../enums/role.enum.js';
import { InvalidOperationError, NotFoundError } from '../errors/domain.errors.js';
import { NoticeFactory } from '../factories/notice.factory.js';
import { repositories } from '../factories/repository.factory.js';
import { minutesFromNow } from '../utils/date.utils.js';
import { EmailService } from './email.service.js';
import { NotificationService } from './notification.service.js';

const hashToken = (token: string): string => createHash('sha256').update(token).digest('hex');

export class PasswordService {
  constructor(
    private readonly users = repositories.user,
    private readonly resets = repositories.passwordReset,
    private readonly adminActions = repositories.adminAction,
    private readonly runInTransaction = repositories.runInTransaction,
    private readonly notifications = new NotificationService(),
    private readonly emails = new EmailService()
  ) {}

  // ---------- Usuarios: link por mail ----------

  async requestReset(email: string): Promise<void> {
    const user = await this.users.findByEmail(email);
    if (user?.role !== Role.USER) return;

    const token = randomBytes(32).toString('base64url');
    const saved = await this.resets.replace(
      {
        userId: user._id,
        email: user.email,
        tokenHash: hashToken(token),
        requestedAt: new Date(),
        expiresAt: minutesFromNow(RESET_TTL_MINUTES),
      },
      new Date(Date.now() - RESET_COOLDOWN_MS)
    );

    if (saved) await this.emails.sendPasswordReset(user.email, token); // si no, hay uno de hace menos de un minuto
  }

  async resetPassword(token: string, password: string): Promise<void> {
    const passwordHash = await bcrypt.hash(password, 10); // lento a propósito: va antes de abrir la transacción

    await this.runInTransaction(async (tx) => {
      const reset = await this.resets.consume(hashToken(token), tx);

      // El email y el rol pudieron cambiar después de mandar el link
      const user =
        reset &&
        (await this.users.changePassword(
          { _id: reset.userId, email: reset.email, role: Role.USER },
          passwordHash,
          tx
        ));

      if (!user) throw new InvalidOperationError('El link no sirve o ya venció. Pedí uno nuevo');
      await this.notifications.notify([NoticeFactory.passwordChanged(user._id)], tx);
    });
  }

  // ---------- Administradores: comando en el servidor ----------

  // Devuelve la contraseña nueva: es la única vez que se la puede ver
  async resetAdminPassword(email: string, operator: string): Promise<string> {
    const password = randomBytes(18).toString('base64url'); // 24 caracteres
    const passwordHash = await bcrypt.hash(password, 10);

    await this.runInTransaction(async (tx) => {
      const admin = await this.users.changePassword({ email, role: Role.ADMIN }, passwordHash, tx);
      if (!admin) throw new NotFoundError(`No hay ningún administrador con el email ${email}`);

      await this.adminActions.create(
        {
          adminEmail: operator,
          action: AdminActionType.RESET_PASSWORD,
          entity: AdminEntity.USER,
          entityId: admin._id,
          entityName: admin.email,
          changes: [], // la contraseña no se anota, ni siquiera hasheada
        },
        tx
      );
      await this.notifications.notify([NoticeFactory.passwordChanged(admin._id)], tx);
    });

    return password;
  }
}
