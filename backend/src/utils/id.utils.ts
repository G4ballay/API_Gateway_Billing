// El formato de los ids de MongoDB: 24 caracteres hexadecimales
export const isId = (value: unknown): value is string =>
  typeof value === 'string' && /^[0-9a-f]{24}$/i.test(value);
