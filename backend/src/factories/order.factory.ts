import {
  ITEM_CATEGORY,
  PAYMENT_TTL_MINUTES,
  PUBLIC_URL,
  STATEMENT_DESCRIPTOR,
  TEST_PAYER_EMAIL,
} from '../config/payment.js';
import { CreditPack } from '../domain/credit-pack.js';
import { Payment } from '../domain/payment.js';
import { User } from '../domain/user.js';

// Lo que se le manda a Mercado Pago para armar la página de pago
export const buildOrder = (payment: Payment, pack: CreditPack, user: User) => {
  const price = (pack.amount / 100).toFixed(2); // "1000.00", como lo pide Mercado Pago
  const returnUrl = `${PUBLIC_URL}/payments/return/${payment._id}`;

  return {
    type: 'online',
    processing_mode: 'manual',
    external_reference: payment._id,
    total_amount: price,
    payer: {
      email: TEST_PAYER_EMAIL || user.email,
      first_name: user.firstName,
      last_name: user.lastName,
      identification: { type: 'DNI', number: user.dni },
    },
    additional_info: {
      // La clave lleva el punto adentro: no es un objeto payer anidado
      'payer.registration_date': user.createdAt.toISOString(),
    },
    expiration_time: `PT${PAYMENT_TTL_MINUTES}M`, // duración ISO 8601: PT30M
    items: [
      {
        title: `${pack.name}: ${pack.credits} créditos`,
        description: `${pack.credits} créditos para usar los servicios de API Gateway`,
        category_id: ITEM_CATEGORY,
        unit_price: price,
        quantity: 1,
      },
    ],
    config: {
      statement_descriptor: STATEMENT_DESCRIPTOR,
      payment_method: { not_allowed_types: ['ticket'] }, // pagos en efectivo
      online: {
        success_url: returnUrl,
        pending_url: returnUrl,
        failure_url: returnUrl,
        auto_return: 'all' as const,
      },
    },
  };
};
