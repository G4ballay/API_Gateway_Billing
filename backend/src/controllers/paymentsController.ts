import { Request, Response } from 'express';
import { isValidObjectId } from 'mongoose';
import { CREDIT_PACKS, PAYMENT_TTL_MINUTES, PUBLIC_URL, orders } from '../config/payment.js';
import { PaymentModel } from '../models/payment.js';
import { syncPayment } from '../utils/syncPayment.js';

const errorText = (error: unknown): unknown => (error instanceof Error ? error.message : error);

export const listPacks = (_req: Request, res: Response): void => {
  res.json(CREDIT_PACKS);
};

export const createPayment = async (req: Request, res: Response): Promise<void> => {
  const pack = CREDIT_PACKS.find((p) => p.id === req.body?.packId);

  if (!pack) {
    res.status(400).json({ error: 'Elegí un pack válido' });
    return;
  }

  // 1. Primero queda anotado acá, como pendiente
  const payment = await PaymentModel.create({
    userId: res.locals.userId,
    packId: pack.id,
    credits: pack.credits,
    amount: pack.amount,
  });

  const price = (pack.amount / 100).toFixed(2); // "1000.00", como lo pide Mercado Pago
  const returnUrl = `${PUBLIC_URL}/payments/return/${payment.id}`;

  try {
    // 2. Después se crea la order en Mercado Pago
    const order = await orders.create({
      body: {
        type: 'online',
        processing_mode: 'manual',
        external_reference: payment.id,
        total_amount: price,
        expiration_time: `PT${PAYMENT_TTL_MINUTES}M`, // duración ISO 8601: PT30M = 30 minutos
        items: [{ title: `${pack.name}: ${pack.credits} créditos`, unit_price: price, quantity: 1 }],
        config: {
          online: {
            success_url: returnUrl,
            pending_url: returnUrl,
            failure_url: returnUrl,
            auto_return: 'all',
          },
        },
      },
      requestOptions: { idempotencyKey: payment.id },
    });

    if (!order.id || !order.checkout_url) {
      throw new Error('La respuesta no trae id o checkout_url');
    }

    payment.orderId = order.id;
    await payment.save();

    // 3. El navegador va a la página de pago
    res.status(201).json({ paymentId: payment.id, checkoutUrl: order.checkout_url });
  } catch (error) {
    console.error('Mercado Pago:', errorText(error));
    res.status(502).json({ error: 'No se pudo iniciar el pago. No se cobró nada.' });
  }
};

export const getPayment = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  // Por id Y por dueño, como en revokeKey
  const findMine = () => PaymentModel.findOne({ _id: id, userId: res.locals.userId });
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

  if (!payment) {
    res.status(404).json({ error: 'Pago no encontrado' });
    return;
  }

  res.json({ _id: payment._id, status: payment.status, credits: payment.credits, cardRejected });
};

// Mercado Pago devuelve acá a la persona, y nosotros la mandamos al panel
export const returnToPanel = (req: Request, res: Response): void => {
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
  const { id } = req.params;

  res.redirect(303, isValidObjectId(id) ? `${frontendUrl}/?payment=${id}` : frontendUrl);
};