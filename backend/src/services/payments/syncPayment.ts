import { orders } from '../../config/payment.js';
import { IPayment } from '../../repositories/mongo/models/payment.model.js';
import { approvePayment, closePayment  } from './settlePayment.js';

// Le pregunta a Mercado Pago cómo está la order y actualiza nuestro pago.
// Devuelve el estado de la order, tal como lo informa Mercado Pago
export const syncPayment = async (payment: IPayment) => {
  if (!payment.orderId) return undefined;

  const paymentId = String(payment._id);
  const order = await orders.get({ id: payment.orderId });

  // La order tiene que ser la de este pago y por el monto que pedimos
  const matches =
    order.external_reference === paymentId &&
    Math.round(Number(order.total_amount) * 100) === payment.amount;

  if (!matches) {
    throw new Error(`La order ${payment.orderId} no coincide con el pago ${paymentId}`);
  }

  const detail = `${order.status}/${order.status_detail}`;
  const attempts = order.transactions?.payments ?? [];

  if (order.status === 'processed' && order.status_detail === 'accredited') {
    const credited = await approvePayment(paymentId);
    console.log(`Pago ${paymentId}: ${credited ? 'acreditado' : 'ya estaba acreditado'}`);
  } else if (['failed', 'canceled', 'expired'].includes(order.status ?? '')) {
    const triedAndFailed = attempts.some((attempt) => attempt.status === 'failed');
    const failedByItself = order.status === 'failed' && order.status_detail !== 'expired';
    const result = triedAndFailed || failedByItself ? 'rejected' : 'expired';
    await closePayment(paymentId, result);
    console.log(`Pago ${paymentId}: ${result === 'rejected' ? 'rechazado' : 'vencido'} (${detail})`);
  } else {
    // Cualquier otro estado: sigue pendiente
    const tried = attempts.map((attempt) => `${attempt.status}/${attempt.status_detail}`);
    console.log(`Pago ${paymentId}: pendiente (${detail})`, tried);
  }

  return order;
};