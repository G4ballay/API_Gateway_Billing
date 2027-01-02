import { Request, Response } from 'express';
import { PaymentService } from '../services/payment.service.js';

export class WebhookController {
  constructor(private readonly paymentService = new PaymentService()) {}

  async mercadoPago(_req: Request, res: Response): Promise<void> {
    await this.paymentService.handleOrderNotice(res.locals.orderId);
    res.json({ received: true }); // 200 también si es repetida o desconocida, para que no insista
  }
}
