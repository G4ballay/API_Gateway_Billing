import { Request, Response } from 'express';
import { PaymentModel } from '../models/payment.js';
import { syncPayment } from '../utils/syncPayment.js';

export const mercadoPagoWebhook = async (_req: Request, res: Response): Promise<void> => {
  // Del aviso solo usamos el id: el resultado se lo preguntamos a Mercado Pago
  const payment = await PaymentModel.findOne({ orderId: res.locals.orderId });

  if (payment) {
    await syncPayment(payment);
  } else {
    console.log(`Aviso de una order desconocida: ${res.locals.orderId}`);
  }

  // 200 también si es repetida o desconocida, para que no insista
  res.json({ received: true });
};