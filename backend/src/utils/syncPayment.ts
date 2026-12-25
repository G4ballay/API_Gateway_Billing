import { orders } from '../config/payment.js';
import { IPayment } from '../models/payment.js';
import { approvePayment, rejectPayment } from './settlePayment.js';

// Le pregunta a Mercado Pago cómo está la order y actualiza nuestro pago
export const syncPayment = async (payment: IPayment): Promise<void> => {
  if (!payment.orderId) return;

  const paymentId = String(payment._id);
  const order = await orders.get({ id: payment.orderId });

  // La order tiene que ser la de este pago y por el monto que pedimos
  const matches =
    order.external_reference === paymentId &&
    Math.round(Number(order.total_amount) * 100) === payment.amount;

  if (!matches) {
    throw new Error(`La order ${payment.orderId} no coincide con el pago ${paymentId}`);
  }

  if (order.status === 'processed' && order.status_detail === 'accredited') {
    const credited = await approvePayment(paymentId);
    console.log(`Pago ${paymentId}: ${credited ? 'acreditado' : 'ya estaba acreditado'}`);
  } else if (order.status === 'failed' || order.status === 'canceled') {
    await rejectPayment(paymentId);
    console.log(`Pago ${paymentId}: rechazado (${order.status_detail})`);
  }
  // Cualquier otro estado: sigue pendiente
};