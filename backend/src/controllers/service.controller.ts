import { Request, Response } from 'express';
import { CatalogService } from '../services/catalog.service.js';

export class ServiceController {
  constructor(private readonly catalogService = new CatalogService()) {}

  async list(_req: Request, res: Response): Promise<void> {
    res.json(await this.catalogService.listServices());
  }
}
