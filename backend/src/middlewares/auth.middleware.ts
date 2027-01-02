import { Request, Response, NextFunction } from 'express';
import { UnauthorizedError } from '../errors/domain.errors.js';
import { AuthService } from '../services/auth.service.js';

const authService = new AuthService();

export const requireAuth = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  // El panel manda: Authorization: Bearer <token>
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new UnauthorizedError('Token requerido');

  const { userId, role } = await authService.checkSession(token);
  res.locals.userId = userId;
  res.locals.tokenRole = role;
  next();
};

// Va siempre después de requireAuth, que deja el userId
export const requireAdmin = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  res.locals.admin = await authService.checkAdmin(res.locals.userId, res.locals.tokenRole);
  next();
};
