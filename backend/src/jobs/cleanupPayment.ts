import { orders, PAYMENT_TTL_MINUTES } from '../config/payment.js';
import { IPayment, PaymentModel } from '../repositories/mongo/models/payment.model.js';
import { closePayment } from '../services/payments/settlePayment.js';
import { syncPayment } from '../services/payments/syncPayment.js';
import { PAYMENT_CLEANUP_EVERY_MS } from '../config/jobs.js';
import { startJob } from '../utils/job.utils.js';

const cleanupPayment = async (payment: IPayment): Promise<void> => {
  const paymentId = String(payment._id);

  // Nunca llegó a tener order: nadie pudo pagarlo
  if (!payment.orderId) {
    await closePayment(paymentId, 'expired');
    return;
  }

  // 1. Primero la verdad: puede estar pagado y que el aviso se haya perdido
  const order = await syncPayment(payment);

  // 2. Si sigue abierta y nadie pagó, se cancela allá y se vuelve a consultar
  if (order?.status === 'created') {
    await orders.cancel({
      id: payment.orderId,
      requestOptions: { idempotencyKey: `cancel-${paymentId}` },
    });
    await syncPayment(payment);
  }
};

export const cleanupPayments = async (): Promise<void> => {
  const limit = new Date(Date.now() - PAYMENT_TTL_MINUTES * 60 * 1000);
  const oldPayments = await PaymentModel.find({ status: 'pending', createdAt: { $lt: limit } });

  for (const payment of oldPayments) {
    try {
      await cleanupPayment(payment);
    } catch (error) {
      // Uno que falla no frena al resto: se reintenta en la próxima vuelta
      console.error(`Limpieza del pago ${payment._id}:`, error instanceof Error ? error.message : error);
    }
  }
};

// Corre al arrancar y después cada 5 minutos
export const startPaymentCleanup = (): void =>
  startJob('Limpieza de pagos', PAYMENT_CLEANUP_EVERY_MS, cleanupPayments);