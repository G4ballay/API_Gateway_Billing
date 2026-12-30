import { orders, PAYMENT_TTL_MINUTES } from '../config/payment.js';
import { IPayment, PaymentModel } from '../models/Payment.js';
import { closePayment } from '../utils/settlePayment.js';
import { syncPayment } from '../utils/syncPayment.js';

const EVERY_MS = process.env.PAYMENT_CLEANUP_INTERVAL_MINUTES ? Number(process.env.PAYMENT_CLEANUP_INTERVAL_MINUTES) * 60 * 1000 : 5 * 60 * 1000;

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
export const startPaymentCleanup = (): void => {
  const run = async (): Promise<void> => {
    try {
      await cleanupPayments();
    } catch (error) {
      console.error('Limpieza de pagos:', error instanceof Error ? error.message : error);
    }
    setTimeout(run, EVERY_MS); // recién al terminar, para que dos vueltas no se pisen
  };

  void run();
};