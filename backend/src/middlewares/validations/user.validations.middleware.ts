import { AppError } from '../../errors/domain.errors.js';

export interface Profile {
  username: string;
  firstName: string;
  lastName: string;
  dni: string;
}

// Si no es texto (falta, o mandaron un número u objeto), lo tratamos como vacío
const clean = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

export const parseProfile = (body: any): Profile => {
  const username = clean(body?.username).toLowerCase();
  const firstName = clean(body?.firstName);
  const lastName = clean(body?.lastName);
  const dni = clean(body?.dni).replace(/[.\s]/g, '');

  if (!/^[a-z0-9_]{3,20}$/.test(username)) {
    throw new AppError(400, 'El usuario lleva de 3 a 20 letras sin acento, números o guiones bajos');
  }
  if (!firstName || !lastName || firstName.length > 50 || lastName.length > 50) {
    throw new AppError(400, 'Nombre y apellido son obligatorios, de hasta 50 caracteres');
  }
  if (!/^\d{7,8}$/.test(dni)) {
    throw new AppError(400, 'El DNI es obligatorio y lleva 7 u 8 números');
  }

  // Solo estos campos: cualquier otra cosa del body se descarta
  return { username, firstName, lastName, dni };
};

// Devuelve el email normalizado
export const parseEmail = (value: unknown): string => {
  const email = clean(value).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new AppError(400, 'El email no es válido');
  return email;
};

export const parseCredentials = (body: any): { email: string; password: string } => {
  const { email, password } = body ?? {};
  // Tienen que ser texto: un objeto como { "$ne": null } llegaría a MongoDB como una consulta
  if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
    throw new AppError(400, 'Email y contraseña requeridos');
  }
  return { email, password };
};