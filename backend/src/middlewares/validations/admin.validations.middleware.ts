import { AppError } from '../../errors/domain.errors.js';

export interface ServiceInput {
  name: string;
  description: string;
  targetUrl: string;
  costPerCall: number;
}

export interface PackInput {
  name: string;
  credits: number;
  amount: number;
}

const clean = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

const isPositiveInt = (value: unknown): value is number => Number.isInteger(value) && Number(value) > 0;

// Devuelve la dirección sin la barra final, o null si no es http(s)
const parseUrl = (value: unknown): string | null => {
  const text = clean(value);
  if (!URL.canParse(text)) return null;
  return /^https?:$/.test(new URL(text).protocol) ? text.replace(/\/+$/, '') : null;
};

const parseName = (value: unknown): string => {
  const name = clean(value);
  if (!name || name.length > 60) throw new AppError(400, 'El nombre debe tener entre 1 y 60 caracteres');
  return name;
};

export const parseService = (body: any): ServiceInput => {
  const name = parseName(body?.name);
  const description = clean(body?.description);
  const targetUrl = parseUrl(body?.targetUrl);
  const costPerCall = body?.costPerCall;

  if (description.length > 200) throw new AppError(400, 'La descripción lleva hasta 200 caracteres');
  if (!targetUrl) throw new AppError(400, 'La dirección debe empezar con http:// o https://');
  if (!isPositiveInt(costPerCall)) throw new AppError(400, 'El costo debe ser un entero mayor que 0');

  return { name, description, targetUrl, costPerCall };
};

export const parsePack = (body: any): PackInput => {
  const name = parseName(body?.name);
  const { credits, amount } = body ?? {};

  if (!isPositiveInt(credits)) throw new AppError(400, 'Los créditos deben ser un entero mayor que 0');
  if (!isPositiveInt(amount)) throw new AppError(400, 'El precio debe ser mayor que 0');

  return { name, credits, amount };
};

// El slug va aparte porque solo se elige al crear
export const parseSlug = (value: unknown): string => {
  const slug = clean(value).toLowerCase();
  if (!/^[a-z0-9-]{2,30}$/.test(slug)) {
    throw new AppError(400, 'El slug lleva de 2 a 30 letras sin acento, números o guiones');
  }
  return slug;
};