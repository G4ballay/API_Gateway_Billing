import { Request, Response } from 'express';
import * as auth from '../services/auth.service.js';
import * as passwords from '../services/password.service.js';
import { parseNewPassword, parseReset } from '../middlewares/validations/auth.validations.middleware.js';
import { parseCredentials, parseEmail, parseProfile } from '../middlewares/validations/user.validations.middleware.js';

export const register = async (req: Request, res: Response): Promise<void> => {
  const { email, password } = parseCredentials(req.body);
  const session = await auth.register(email, parseNewPassword(password), parseProfile(req.body));
  res.status(201).json({ message: 'Usuario registrado exitosamente', ...session });
};

export const login = async (req: Request, res: Response): Promise<void> => {
  const { email, password } = parseCredentials(req.body);
  res.json({ message: 'Login exitoso', ...(await auth.login(email, password)) });
};

export const forgotPassword = (req: Request, res: Response): void => {
  const email = parseEmail(req.body?.email);

  // Sin await: si esperara, la demora del mail delataría qué emails tienen cuenta
  passwords.requestReset(email).catch((error) => {
    console.error('Contraseña olvidada:', error instanceof Error ? error.message : error);
  });

  res.json({ message: 'Si hay una cuenta con ese email, te mandamos un link para elegir otra contraseña' });
};

export const resetPassword = async (req: Request, res: Response): Promise<void> => {
  const { token, password } = parseReset(req.body);
  await passwords.resetPassword(token, password);
  res.json({ message: 'Contraseña cambiada. Ya podés iniciar sesión' });
};