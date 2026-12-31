import { isValidObjectId } from 'mongoose';
import { PAYMENT_TTL_MINUTES, PUBLIC_URL, TEST_PAYER_EMAIL, STATEMENT_DESCRIPTOR, ITEM_CATEGORY, orders } from '../config/payment.js';
import { AppError } from '../errors/domain.errors.js';
import { CreditPackModel, ICreditPack } from '../repositories/mongo/models/credit-pack.model.js';
import { IPayment, PaymentModel } from '../repositories/mongo/models/payment.model.js';
import { IUser, UserModel } from '../repositories/mongo/models/user.model.js';
import { syncPayment } from './payments/syncPayment.js';

const errorText = (error: unknown): unknown => (error instanceof Error ? error.message : error);

// Lo que se le manda a Mercado Pago para armar la página de pago
const buildOrder = (payment: IPayment, pack: ICreditPack, user: IUser) => {
  const price = (pack.amount / 100).toFixed(2); // "1000.00", como lo pide Mercado Pago
  const returnUrl = `${PUBLIC_URL}/payments/return/${payment._id}`;

  return {
    type: 'online',
    processing_mode: 'manual',
    external_reference: String(payment._id),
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

export const createPayment = async (userId: string, packId: unknown) => {
  const pack = typeof packId === 'string' && isValidObjectId(packId)
    ? await CreditPackModel.findOne({ _id: packId, enabled: true })
    : null;
  if (!pack) throw new AppError(400, 'Elegí un pack válido');

  // El email sale de la base, no del navegador
  const user = await UserModel.findById(userId).select('email firstName lastName dni createdAt');
  if (!user) throw new AppError(404, 'Usuario no encontrado');

  // Las cuentas viejas pueden no tener estos datos, y Mercado Pago los pide
  if (!user.firstName || !user.lastName || !user.dni) {
    throw new AppError(409, 'Completá tu nombre, apellido y DNI en tu perfil antes de pagar');
  }

  // 1. Primero queda anotado acá, como pendiente
  const payment = await PaymentModel.create({
    userId,
    packId: pack.id,
    credits: pack.credits,
    amount: pack.amount,
  });

  try {
    // 2. Después se crea la order en Mercado Pago
    const order = await orders.create({
      body: buildOrder(payment, pack, user),
      requestOptions: { idempotencyKey: payment.id },
    });

    if (!order.id || !order.checkout_url) {
      throw new Error('La respuesta no trae id o checkout_url');
    }

    payment.orderId = order.id;
    await payment.save();

    // 3. El navegador va a la página de pago
    return { paymentId: payment.id as string, checkoutUrl: order.checkout_url };
  } catch (error) {
    console.error('Mercado Pago:', errorText(error));
    throw new AppError(502, 'No se pudo iniciar el pago. No se cobró nada.');
  }
};

export const getPayment = async (userId: string, id: string) => {
  // Por id Y por dueño, como en revokeKey
  const findMine = () => PaymentModel.findOne({ _id: id, userId });
  let cardRejected = false;
  let payment = isValidObjectId(id) ? await findMine() : null;

  if (payment?.status === 'pending') {
    try {
      const order = await syncPayment(payment); // por si el aviso no llegó
      cardRejected = order?.status_detail === 'waiting_retry';
      payment = await findMine();
    } catch (error) {
      console.error('No se pudo consultar el pago:', errorText(error));
    }
  }

  if (!payment) throw new AppError(404, 'Pago no encontrado');

  return { _id: payment._id, status: payment.status, credits: payment.credits, cardRejected };
};

// Del aviso solo usamos el id: el resultado se lo preguntamos a Mercado Pago
export const handleOrderNotice = async (orderId: string): Promise<void> => {
  const payment = await PaymentModel.findOne({ orderId });

  if (payment) {
    await syncPayment(payment);
  } else {
    console.log(`Aviso de una order desconocida: ${orderId}`);
  }
};