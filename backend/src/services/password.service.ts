import bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'crypto';
import mongoose from 'mongoose';
import { RESET_COOLDOWN_MS, RESET_TTL_MINUTES } from '../config/passwords.js';
import { AppError } from '../errors/domain.errors.js';
import { PasswordResetModel } from '../repositories/mongo/models/password-reset.model.js';
import { UserModel } from '../repositories/mongo/models/user.model.js';
import { sendPasswordResetEmail } from './email.service.js';
import { notifyPasswordChanged } from '../factories/notice.factory.js';
import { AdminActionModel } from '../repositories/mongo/models/admin-action.model.js';

const hashToken = (token: string): string => createHash('sha256').update(token).digest('hex');

// Lo que cambia en la cuenta: la contraseña nueva, y un número que deja afuera a los JWT anteriores
const newPassword = (passwordHash: string) => ({ $set: { passwordHash }, $inc: { sessionVersion: 1 } });

// ---------- Usuarios: link por mail ----------

export const requestReset = async (email: string): Promise<void> => {
  const user = await UserModel.findOne({ email, role: 'user' }).select('email');
  if (!user) return;

  const token = randomBytes(32).toString('base64url');
  const now = Date.now();

  try {
    // Reemplaza el link anterior, o crea el primero
    await PasswordResetModel.updateOne(
      { userId: user._id, requestedAt: { $lte: new Date(now - RESET_COOLDOWN_MS) } },
      {
        $set: {
          email: user.email,
          tokenHash: hashToken(token),
          requestedAt: new Date(now),
          expiresAt: new Date(now + RESET_TTL_MINUTES * 60_000),
        },
      },
      { upsert: true }
    );
  } catch (error: any) {
    if (error?.code === 11000) return; // hay uno de hace menos de un minuto: no se manda otro
    throw error;
  }

  await sendPasswordResetEmail(user.email, token);
};

export const resetPassword = async (token: string, password: string): Promise<void> => {
  const passwordHash = await bcrypt.hash(password, 10); // lento a propósito: va antes de abrir la transacción

  await mongoose.connection.transaction(async (session) => {
    // Buscar y borrar en un solo paso: de dos pedidos con el mismo link, uno solo lo encuentra
    const reset = await PasswordResetModel.findOneAndDelete(
      { tokenHash: hashToken(token), expiresAt: { $gt: new Date() } },
      { session }
    );

    // El email y el rol pudieron cambiar después de mandar el link
    const user =
      reset &&
      (await UserModel.findOneAndUpdate(
        { _id: reset.userId, email: reset.email, role: 'user' },
        newPassword(passwordHash),
        { session }
      ));

    if (!user) throw new AppError(400, 'El link no sirve o ya venció. Pedí uno nuevo');
    await notifyPasswordChanged(user._id, session);
  });
};

// ---------- Administradores: comando en el servidor ----------

// Devuelve la contraseña nueva: es la única vez que se la puede ver
export const resetAdminPassword = async (email: string, operator: string): Promise<string> => {
  const password = randomBytes(18).toString('base64url'); // 24 caracteres
  const passwordHash = await bcrypt.hash(password, 10);

  await mongoose.connection.transaction(async (session) => {
    const admin = await UserModel.findOneAndUpdate({ email, role: 'admin' }, newPassword(passwordHash), { session });
    if (!admin) throw new AppError(404, `No hay ningún administrador con el email ${email}`);

    await new AdminActionModel({
      adminEmail: operator,
      action: 'reset_password',
      entity: 'user',
      entityId: admin._id,
      entityName: admin.email,
      changes: [], // la contraseña no se anota, ni siquiera hasheada
    }).save({ session });
    await notifyPasswordChanged(admin._id, session);
  });

  return password;
};