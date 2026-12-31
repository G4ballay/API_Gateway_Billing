import { Request, Response } from 'express';
import * as users from '../services/user.service.js';
import { parseEmail, parseProfile } from '../middlewares/validations/user.validations.middleware.js';

export const getMe = async (_req: Request, res: Response): Promise<void> => {
  res.json(await users.getProfile(res.locals.userId));
};

export const updateMe = async (req: Request, res: Response): Promise<void> => {
  const profile = parseProfile(req.body);
  const email = parseEmail(req.body.email);
  const currentPassword = String(req.body.currentPassword ?? '');

  res.json(await users.updateProfile(res.locals.userId, profile, email, currentPassword));
};