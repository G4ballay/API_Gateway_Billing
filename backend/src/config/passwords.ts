import 'dotenv/config';

const ttl = Number(process.env.PASSWORD_RESET_TTL_MINUTES);

// Cuánto dura el link que llega por mail
export const RESET_TTL_MINUTES = ttl > 0 ? ttl : 30;

// Cuánto hay que esperar para pedir otro link para la misma cuenta
export const RESET_COOLDOWN_MS = 60_000;