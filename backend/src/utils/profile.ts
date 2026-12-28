export interface Profile {
  username: string;
  firstName: string;
  lastName: string;
  dni: string;
}

type ProfileResult = { ok: true; profile: Profile } | { ok: false; error: string };

// Si no es texto (falta, o mandaron un número u objeto), lo tratamos como vacío
const clean = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

export const parseProfile = (body: any): ProfileResult => {
  const username = clean(body?.username).toLowerCase();
  const firstName = clean(body?.firstName);
  const lastName = clean(body?.lastName);
  const dni = clean(body?.dni).replace(/[.\s]/g, '');

  if (!/^[a-z0-9_]{3,20}$/.test(username)) {
    return { ok: false, error: 'El usuario lleva de 3 a 20 letras sin acento, números o guiones bajos' };
  }
  if (!firstName || !lastName || firstName.length > 50 || lastName.length > 50) {
    return { ok: false, error: 'Nombre y apellido son obligatorios, de hasta 50 caracteres' };
  }
  if (!/^\d{7,8}$/.test(dni)) {
    return { ok: false, error: 'El DNI es obligatorio y lleva 7 u 8 números' };
  }

  // Solo estos campos: cualquier otra cosa del body se descarta
  return { ok: true, profile: { username, firstName, lastName, dni } };
};

// Si MongoDB rechazó la escritura por un índice único, dice qué dato estaba repetido
export const duplicateMessage = (error: any): string | null => {
  if (error?.code !== 11000) return null;
  return error.keyPattern?.username
    ? 'Ese nombre de usuario ya está en uso'
    : 'Ya existe una cuenta con ese email';
};

// Devuelve el email normalizado, o null si no tiene forma de email
export const parseEmail = (value: unknown): string | null => {
  const email = clean(value).toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
};