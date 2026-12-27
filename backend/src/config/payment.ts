import 'dotenv/config';
import { MercadoPagoConfig, Order } from 'mercadopago';

const required = (name: string): string => {
  const value = process.env[name];
  if (!value) throw new Error(`Falta ${name} en backend/.env`);
  return value;
};

export const WEBHOOK_SECRET = required('MP_WEBHOOK_SECRET');

// Dirección pública del backend: la que da el túnel
export const PUBLIC_URL = required('PUBLIC_URL');

// Cuánto tiempo tiene la persona para pagar
export const PAYMENT_TTL_MINUTES = Number(process.env.PAYMENT_TTL_MINUTES) || 30;

export const orders = new Order(
  new MercadoPagoConfig({
    accessToken: required('MP_ACCESS_TOKEN'),
    options: { timeout: 5000 },
  })
);

// El precio vive en el servidor: el navegador solo elige cuál quiere
export const CREDIT_PACKS = [
  { id: 'chico', name: 'Pack chico', credits: 100, amount: 100_000 }, // $ 1.000 en centavos
  { id: 'mediano', name: 'Pack mediano', credits: 500, amount: 450_000 },
  { id: 'grande', name: 'Pack grande', credits: 1000, amount: 800_000 },
];