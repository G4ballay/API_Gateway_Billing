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

// Nombre que ve la persona en el resumen de su tarjeta (hasta 13 caracteres)
export const STATEMENT_DESCRIPTOR = 'API GATEWAY';

// Solo para pruebas: si está definido, reemplaza al email real del comprador
export const TEST_PAYER_EMAIL = process.env.MP_TEST_PAYER_EMAIL;

// Rubro de lo que vendemos: Mercado Pago lo usa para prevenir fraudes
export const ITEM_CATEGORY = 'services';

export const orders = new Order(
  new MercadoPagoConfig({
    accessToken: required('MP_ACCESS_TOKEN'),
    options: { timeout: 5000 },
  })
);