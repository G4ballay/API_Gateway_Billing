import { logger } from '../config/logger.js';
import { orders, PAYMENT_TTL_MINUTES } from '../config/payment.js';
import { Payment } from '../domain/payment.js';
import { PaymentStatus } from '../enums/payment-status.enum.js';
import { ConflictError, InvalidOperationError, NotFoundError, UpstreamError } from '../errors/domain.errors.js';
import { buildOrder } from '../factories/order.factory.js';
import { repositories } from '../factories/repository.factory.js';
import { errorText } from '../utils/error.utils.js';

export class PaymentService {
  constructor(
    private readonly payments = repositories.payment,
    private readonly packs = repositories.creditPack,
    private readonly users = repositories.user,
    private readonly runInTransaction = repositories.runInTransaction
  ) {}

  async create(userId: string, packId: string): Promise<{ paymentId: string; checkoutUrl: string }> {
    const pack = await this.packs.findEnabledById(packId);
    if (!pack) throw new InvalidOperationError('Elegí un pack válido');

    // El email sale de la base, no del navegador
    const user = await this.users.findById(userId);
    if (!user) throw new NotFoundError('Usuario no encontrado');
    if (!user.canPay()) {
      throw new ConflictError('Completá tu nombre, apellido y DNI en tu perfil antes de pagar');
    }

    // 1. Primero queda anotado acá, como pendiente
    const payment = await this.payments.create({
      userId,
      packId: pack._id,
      credits: pack.credits,
      amount: pack.amount,
    });

    try {
      // 2. Después se crea la order en Mercado Pago
      const order = await orders.create({
        body: buildOrder(payment, pack, user),
        requestOptions: { idempotencyKey: payment._id },
      });

      if (!order.id || !order.checkout_url) {
        throw new Error('La respuesta no trae id o checkout_url');
      }

      await this.payments.setOrder(payment._id, order.id);

      // 3. El navegador va a la página de pago
      return { paymentId: payment._id, checkoutUrl: order.checkout_url };
    } catch (error) {
      logger.error({ err: error, paymentId: payment._id }, 'Mercado Pago');
      throw new UpstreamError('No se pudo iniciar el pago. No se cobró nada.');
    }
  }

  async get(userId: string, id: string) {
    let cardRejected = false;
    let payment = await this.payments.findMine(id, userId);

    if (payment?.status === PaymentStatus.PENDING) {
      try {
        const order = await this.sync(payment); // por si el aviso no llegó
        cardRejected = order?.status_detail === 'waiting_retry';
        payment = await this.payments.findMine(id, userId);
      } catch (error) {
        logger.error({ err: error, paymentId: id }, 'No se pudo consultar el pago');
      }
    }

    if (!payment) throw new NotFoundError('Pago no encontrado');

    return { _id: payment._id, status: payment.status, credits: payment.credits, cardRejected };
  }

  // Del aviso solo usamos el id: el resultado se lo preguntamos a Mercado Pago
  async handleOrderNotice(orderId: string): Promise<void> {
    const payment = await this.payments.findByOrder(orderId);

    if (payment) {
      await this.sync(payment);
    } else {
      logger.info({ orderId }, 'Aviso de una order desconocida');
    }
  }

  // Devuelve true si esta llamada acreditó, false si ya estaba acreditado
  approve(paymentId: string): Promise<boolean> {
    return this.runInTransaction(async (tx) => {
      // 1. Pasa a aprobado, solo si todavía no lo estaba
      const payment = await this.payments.approve(paymentId, tx);
      if (!payment) return false;

      // 2. Acredita, en la misma transacción
      const credited = await this.users.topUpCredits(payment.userId, payment.credits, tx);

      // Lanzar un error deshace también el paso 1
      if (!credited) throw new Error('El usuario del pago no existe');
      return true;
    });
  }

  // Cierra los pagos que se quedaron sin pagar
  async cleanup(): Promise<void> {
    const old = await this.payments.findPendingBefore(new Date(Date.now() - PAYMENT_TTL_MINUTES * 60_000));

    for (const payment of old) {
      try {
        await this.cleanupOne(payment);
      } catch (error) {
        // Uno que falla no frena al resto: se reintenta en la próxima vuelta
        logger.error({ err: error, paymentId: payment._id }, 'Limpieza del pago');
      }
    }
  }

  private async cleanupOne(payment: Payment): Promise<void> {
    // Nunca llegó a tener order: nadie pudo pagarlo
    if (!payment.orderId) {
      await this.payments.close(payment._id, PaymentStatus.EXPIRED);
      return;
    }

    // 1. Primero la verdad: puede estar pagado y que el aviso se haya perdido
    const order = await this.sync(payment);

    // 2. Si sigue abierta y nadie pagó, se cancela allá y se vuelve a consultar
    if (order?.status === 'created') {
      await orders.cancel({
        id: payment.orderId,
        requestOptions: { idempotencyKey: `cancel-${payment._id}` },
      });
      await this.sync(payment);
    }
  }

  // Le pregunta a Mercado Pago cómo está la order y actualiza nuestro pago.
  // Devuelve el estado de la order, tal como lo informa Mercado Pago
  private async sync(payment: Payment) {
    if (!payment.orderId) return undefined;

    const { _id } = payment;
    const order = await orders.get({ id: payment.orderId });
    if (!payment.matches(order)) {
      throw new Error(`La order ${payment.orderId} no coincide con el pago ${_id}`);
    }

    const detail = `${order.status}/${order.status_detail}`;
    const attempts = order.transactions?.payments ?? [];

    if (order.status === 'processed' && order.status_detail === 'accredited') {
      const credited = await this.approve(_id);
      logger.info({ paymentId: _id, credited }, credited ? 'Pago acreditado' : 'El pago ya estaba acreditado');
    } else if (['failed', 'canceled', 'expired'].includes(order.status ?? '')) {
      const triedAndFailed = attempts.some((attempt) => attempt.status === 'failed');
      const failedByItself = order.status === 'failed' && order.status_detail !== 'expired';
      const result = triedAndFailed || failedByItself ? PaymentStatus.REJECTED : PaymentStatus.EXPIRED;
      await this.payments.close(_id, result);
      logger.info({ paymentId: _id, result, detail }, 'Pago cerrado');
    } else {
      // Cualquier otro estado: sigue pendiente
      const tried = attempts.map((attempt) => `${attempt.status}/${attempt.status_detail}`);
      logger.info({ paymentId: _id, detail, tried }, 'Pago pendiente');
    }

    return order;
  }
}
