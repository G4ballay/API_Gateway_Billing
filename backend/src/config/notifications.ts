import 'dotenv/config';

// Lee un número del .env. Si falta o no es mayor que 0, usa el valor por defecto
const positive = (name: string, byDefault: number): number => {
  const value = Number(process.env[name]);
  return value > 0 ? value : byDefault;
};

// Se avisa cuando el saldo queda en este número o por debajo
export const LOW_CREDITS = positive('LOW_CREDITS_THRESHOLD', 30);

// Cuántos rechazos, en cuánto tiempo, cuentan como abuso
export const ABUSE_REJECTIONS = positive('ABUSE_REJECTIONS', 20);
export const ABUSE_WINDOW_SECONDS = Math.ceil(positive('ABUSE_WINDOW_MINUTES', 5) * 60);

// Cuánto se espera antes de repetir el aviso de abuso
export const ABUSE_COOLDOWN_SECONDS = Math.ceil(positive('ABUSE_COOLDOWN_MINUTES', 60) * 60);

// Para escribir las fechas dentro de los avisos
export const TIME_ZONE = process.env.TIME_ZONE || 'America/Argentina/Buenos_Aires';