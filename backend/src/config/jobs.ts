import 'dotenv/config';

// Lee minutos del .env y los pasa a milisegundos. Si falta, no es un número o no es mayor que 0, usa el valor por defecto
const minutes = (name: string, byDefault: number): number => {
  const value = Number(process.env[name]);
  return (value > 0 ? value : byDefault) * 60_000;
};

export const PAYMENT_CLEANUP_EVERY_MS = minutes('PAYMENT_CLEANUP_INTERVAL_MINUTES', 5);
export const USAGE_CLEANUP_EVERY_MS = minutes('USAGE_CLEANUP_INTERVAL_MINUTES', 1);
export const USAGE_STUCK_AFTER_MS = minutes('USAGE_STUCK_AFTER_MINUTES', 1);
export const KEY_REVOCATION_EVERY_MS = minutes('KEY_REVOCATION_INTERVAL_MINUTES', 1);
export const EMAIL_EVERY_MS = minutes('EMAIL_INTERVAL_MINUTES', 0.5);