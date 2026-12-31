import { Request, Response } from 'express';
import * as auth from '../services/auth.service.js';
import { parseCredentials, parseProfile } from '../validators/profile.validator.js';

export const register = async (req: Request, res: Response): Promise<void> => {
  const { email, password } = parseCredentials(req.body);
  const session = await auth.register(email, password, parseProfile(req.body));
  res.status(201).json({ message: 'Usuario registrado exitosamente', ...session });
};

export const login = async (req: Request, res: Response): Promise<void> => {
  const { email, password } = parseCredentials(req.body);
  res.json({ message: 'Login exitoso', ...(await auth.login(email, password)) });
};