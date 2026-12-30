type Parsed<T> = { ok: true; values: T } | { ok: false; error: string };

const clean = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

const isPositiveInt = (value: unknown): value is number => Number.isInteger(value) && Number(value) > 0;

// Devuelve la dirección sin la barra final, o null si no es http(s)
const parseUrl = (value: unknown): string | null => {
  const text = clean(value);
  if (!URL.canParse(text)) return null;
  return /^https?:$/.test(new URL(text).protocol) ? text.replace(/\/+$/, '') : null;
};

export const parseService = (body: any): Parsed<{
  name: string;
  description: string;
  targetUrl: string;
  costPerCall: number;
}> => {
  const name = clean(body?.name);
  const description = clean(body?.description);
  const targetUrl = parseUrl(body?.targetUrl);
  const costPerCall = body?.costPerCall;

  if (!name || name.length > 60) return { ok: false, error: 'El nombre debe tener entre 1 y 60 caracteres' };
  if (description.length > 200) return { ok: false, error: 'La descripción lleva hasta 200 caracteres' };
  if (!targetUrl) return { ok: false, error: 'La dirección debe empezar con http:// o https://' };
  if (!isPositiveInt(costPerCall)) return { ok: false, error: 'El costo debe ser un entero mayor que 0' };

  return { ok: true, values: { name, description, targetUrl, costPerCall } };
};

export const parsePack = (body: any): Parsed<{ name: string; credits: number; amount: number }> => {
  const name = clean(body?.name);
  const { credits, amount } = body ?? {};

  if (!name || name.length > 60) return { ok: false, error: 'El nombre debe tener entre 1 y 60 caracteres' };
  if (!isPositiveInt(credits)) return { ok: false, error: 'Los créditos deben ser un entero mayor que 0' };
  if (!isPositiveInt(amount)) return { ok: false, error: 'El precio debe ser mayor que 0' };

  return { ok: true, values: { name, credits, amount } };
};

// El slug va aparte porque solo se elige al crear
export const parseSlug = (value: unknown): string | null => {
  const slug = clean(value).toLowerCase();
  return /^[a-z0-9-]{2,30}$/.test(slug) ? slug : null;
};