import 'dotenv/config';

// Cuántos días siguen sirviendo las claves de un servicio después de deshabilitarlo
const GRACE_DAYS = Number(process.env.SERVICE_GRACE_DAYS) || 7;

export const graceDeadline = (): Date => new Date(Date.now() + GRACE_DAYS * 24 * 60 * 60 * 1000);