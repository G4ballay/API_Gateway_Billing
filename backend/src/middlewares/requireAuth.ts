import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt.js';

export const requireAuth = (req: Request, res: Response, next: NextFunction): void => {
  // El panel manda: Authorization: Bearer <token>
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');

  if (scheme !== 'Bearer' || !token) {
    res.status(401).json({ error: 'Token requerido' });
    return;
  }

  try {
    const { userId, role } = verifyToken(token);
    res.locals.userId = userId;
    res.locals.tokenRole = role;
  } catch {
    res.status(401).json({ error: 'Token inválido o vencido' });
    return;
  }

  next();
};