import { Request, Response } from 'express';
import { UserModel } from '../models/User.js';

export const getMe = async (_req: Request, res: Response): Promise<void> => {
  // El id lo dejó el middleware después de validar el token
  const user = await UserModel.findById(res.locals.userId)
    .select('email creditsBalance');

  if (!user) {
    res.status(404).json({ error: 'Usuario no encontrado' });
    return;
  }

  res.json(user);
};