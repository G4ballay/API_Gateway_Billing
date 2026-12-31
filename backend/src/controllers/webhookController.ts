import { Request, Response } from 'express';
import { handleOrderNotice } from '../services/payments/payments.service.js';

export const mercadoPagoWebhook = async (_req: Request, res: Response): Promise<void> => {
  await handleOrderNotice(res.locals.orderId);
  res.json({ received: true }); // 200 también si es repetida o desconocida, para que no insista
};