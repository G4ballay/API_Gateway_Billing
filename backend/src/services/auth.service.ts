import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { AppError } from '../errors/domain.errors.js';
import { IUser, UserModel } from '../repositories/mongo/models/user.model.js';
import { generateToken, TokenPayload, verifyToken } from '../utils/jwt.utils.js';
import { Profile } from '../middlewares/validations/user.validations.middleware.js';
import { notifyWelcome } from '../factories/notice.factory.js';
import { toUserError } from './user.service.js';

// Lo que recibe el panel al entrar, sea por registro o por login
const openSession = (user: IUser) => ({
  token: generateToken({ userId: String(user._id), email: user.email, role: user.role, sessionVersion: user.sessionVersion }),
  user: { id: user._id, email: user.email, creditsBalance: user.creditsBalance },
});

export const register = async (email: string, password: string, profile: Profile) => {
  const passwordHash = await bcrypt.hash(password, 10);

  try {
    // La cuenta y su bienvenida se guardan juntas, o no se guarda ninguna
    const user = await mongoose.connection.transaction(async (session) => {
      const newUser = new UserModel({ email, passwordHash, ...profile });
      await newUser.save({ session });
      await notifyWelcome(newUser._id, newUser.creditsBalance, session);
      return newUser;
    });
    return openSession(user);
  } catch (error) {
    throw toUserError(error);
  }
};

export const login = async (email: string, password: string) => {
  const user = await UserModel.findOne({ email });

  // El mismo mensaje en los dos casos, para no revelar qué emails tienen cuenta
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new AppError(401, 'Credenciales inválidas');
  }
  return openSession(user);
};

// El token está bien firmado, no venció, y la contraseña no cambió desde que se emitió
export const checkSession = async (token: string): Promise<TokenPayload & { exp: number }> => {
  const expired = new AppError(401, 'La sesión no es válida o venció');

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    throw expired;
  }

  const user = await UserModel.findById(payload.userId).select('sessionVersion');
  if (!user || user.sessionVersion !== payload.sessionVersion) throw expired;
  return payload;
};