import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/domain.errors.js';
import { checkSession } from '../services/auth.service.js'

export const requireAuth = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  // El panel manda: Authorization: Bearer <token>
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new AppError(401, 'Token requerido');

  const { userId, role } = await checkSession(token);
  res.locals.userId = userId;
  res.locals.tokenRole = role;
  next();
};