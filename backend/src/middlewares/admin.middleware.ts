import { Request, Response, NextFunction } from 'express';
import { UserModel } from '../repositories/mongo/models/user.model.js';

// Va siempre después de requireAuth, que deja el userId
export const requireAdmin = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  // Se consulta la base en cada pedido: el token dura 7 días y el rol puede cambiar antes
  const admin = await UserModel.findOne({ _id: res.locals.userId, role: 'admin' }).select('email');

  if (!admin) {
    res.status(403).json({ error: 'Necesitás ser administrador' });
    return;
  }

  if (res.locals.tokenRole !== 'admin') {
    res.status(401).json({ error: 'Volvé a iniciar sesión para administrar' });
    return;
  }

  res.locals.admin = { id: admin._id, email: admin.email };
  next();
};