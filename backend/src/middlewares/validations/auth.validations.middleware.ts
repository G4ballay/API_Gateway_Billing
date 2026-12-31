import { AppError } from '../../errors/domain.errors.js';

// Para contraseñas nuevas. El login no la usa: quien ya tiene una más corta tiene que poder entrar
export const parseNewPassword = (value: unknown): string => {
  if (typeof value !== 'string' || value.length < 8) {
    throw new AppError(400, 'La contraseña lleva al menos 8 caracteres');
  }
  // bcrypt ignora todo lo que pase de 72 bytes
  if (Buffer.byteLength(value) > 72) throw new AppError(400, 'La contraseña es demasiado larga');
  return value;
};

export const parseReset = (body: any): { token: string; password: string } => {
  const token = body?.token;
  if (typeof token !== 'string' || !token) throw new AppError(400, 'Falta el token del link');
  return { token, password: parseNewPassword(body.password) };
};