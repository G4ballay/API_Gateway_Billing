import { Request, Response } from 'express';
import { UserModel } from '../models/User.js';
import bcrypt from 'bcryptjs';
import { duplicateMessage, parseEmail, parseProfile } from '../utils/profile.js';

const PROFILE_FIELDS = 'email username firstName lastName dni creditsBalance role updatedAt';

export const getMe = async (_req: Request, res: Response): Promise<void> => {
  // El id lo dejó el middleware después de validar el token
  const user = await UserModel.findById(res.locals.userId)
    .select(PROFILE_FIELDS);

  if (!user) {
    res.status(404).json({ error: 'Usuario no encontrado' });
    return;
  }

  res.json(user);
};

export const updateMe = async (req: Request, res: Response): Promise<void> => {
  const parsed = parseProfile(req.body);
  if (!parsed.ok) {
    res.status(400).json({ error: parsed.error });
    return;
  }

  const email = parseEmail(req.body.email);
  if (!email) {
    res.status(400).json({ error: 'El email no es válido' });
    return;
  }

  try {
    const user = await UserModel.findById(res.locals.userId);
    if (!user) {
      res.status(404).json({ error: 'Usuario no encontrado' });
      return;
    }

    // El email es la llave de la cuenta: cambiarlo exige la contraseña
    if (email !== user.email) {
      const password = String(req.body.currentPassword ?? '');
      if (!(await bcrypt.compare(password, user.passwordHash))) {
        res.status(403).json({ error: 'La contraseña actual no es correcta' });
        return;
      }
    }

    user.set({ ...parsed.profile, email });
    await user.save(); // escribe solo los campos que cambiaron
    await getMe(req, res); // responde con el perfil, sin passwordHash
  } catch (error) {
    const duplicate = duplicateMessage(error);
    if (duplicate) {
      res.status(409).json({ error: duplicate });
      return;
    }
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};