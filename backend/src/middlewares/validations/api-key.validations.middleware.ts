import { AppError } from '../../errors/domain.errors.js';

const clean = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

export const parseNewKey = (body: any): { name: string; serviceSlug: string } => {
  const name = clean(body?.name);
  if (!name || name.length > 60) throw new AppError(400, 'El nombre debe tener entre 1 y 60 caracteres');

  return { name, serviceSlug: clean(body?.serviceSlug) };
};