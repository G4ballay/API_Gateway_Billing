import bcrypt from 'bcryptjs';
import { AppError } from '../errors/domain.errors.js';
import { UserModel } from '../repositories/mongo/models/user.model.js';
import { Profile } from '../middlewares/validations/user.validations.middleware.js';

const PROFILE_FIELDS = 'email username firstName lastName dni creditsBalance role updatedAt';

// Si MongoDB rechazó la escritura por un índice único, dice qué dato estaba repetido
export const toUserError = (error: any): unknown => {
  if (error?.code !== 11000) return error;
  return new AppError(
    409,
    error.keyPattern?.username
      ? 'Ese nombre de usuario ya está en uso'
      : 'Ya existe una cuenta con ese email'
  );
};

export const getProfile = async (userId: string) => {
  const user = await UserModel.findById(userId).select(PROFILE_FIELDS);
  if (!user) throw new AppError(404, 'Usuario no encontrado');
  return user;
};

export const updateProfile = async (
  userId: string,
  profile: Profile,
  email: string,
  currentPassword: string
) => {
  const user = await UserModel.findById(userId);
  if (!user) throw new AppError(404, 'Usuario no encontrado');

  // El email es la llave de la cuenta: cambiarlo exige la contraseña
  if (email !== user.email && !(await bcrypt.compare(currentPassword, user.passwordHash))) {
    throw new AppError(403, 'La contraseña actual no es correcta');
  }

  user.set({ ...profile, email });
  try {
    await user.save(); // escribe solo los campos que cambiaron
  } catch (error) {
    throw toUserError(error);
  }

  return getProfile(userId); // sin passwordHash
};