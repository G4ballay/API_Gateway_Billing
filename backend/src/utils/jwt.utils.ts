import jwt from 'jsonwebtoken';
import { Role } from '../enums/role.enum.js';

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_key_dev';

const ADMIN_TOKEN_HOURS = Number(process.env.ADMIN_TOKEN_HOURS) || 2;

export interface TokenPayload {
  userId: string;
  email: string;
  role: Role;
  sessionVersion: number;
}

export const generateToken = (payload: TokenPayload): string => {
  const hours = payload.role === Role.ADMIN ? ADMIN_TOKEN_HOURS : 7 * 24;
  return jwt.sign(payload, JWT_SECRET, { expiresIn: Math.round(hours * 60 * 60) }); // en segundos
};

export const verifyToken = (token: string): TokenPayload & { exp: number } => {
  return jwt.verify(token, JWT_SECRET) as TokenPayload & { exp: number };
};
