import { Request, Response } from 'express';
import { matchedData } from 'express-validator';
import { CatalogService } from '../services/catalog.service.js';
import { PaymentService } from '../services/payment.service.js';
import { isId } from '../utils/id.utils.js';

export class PaymentController {
  constructor(
    private readonly paymentService = new PaymentService(),
    private readonly catalogService = new CatalogService()
  ) {}

  async listPacks(_req: Request, res: Response): Promise<void> {
    res.json(await this.catalogService.listPacks());
  }

  async create(req: Request, res: Response): Promise<void> {
    res.status(201).json(await this.paymentService.create(res.locals.userId, matchedData(req).packId));
  }

  async get(req: Request<{ id: string }>, res: Response): Promise<void> {
    res.json(await this.paymentService.get(res.locals.userId, req.params.id));
  }

  // Mercado Pago devuelve acá a la persona, y nosotros la mandamos al panel
  returnToPanel(req: Request<{ id: string }>, res: Response): void {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const { id } = req.params;

    res.redirect(303, isId(id) ? `${frontendUrl}/?payment=${id}` : frontendUrl);
  }
}
