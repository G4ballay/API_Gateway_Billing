import { Request, Response } from 'express';
import { matchedData } from 'express-validator';
import { CreditService } from '../services/credit.service.js';

export class UsageController {
  constructor(private readonly creditService = new CreditService()) {}

  async list(req: Request, res: Response): Promise<void> {
    const { page, ...filter } = matchedData(req);
    res.json(await this.creditService.list(res.locals.userId, filter, page));
  }
}
