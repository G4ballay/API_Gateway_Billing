import { Request, Response } from 'express';
import { matchedData } from 'express-validator';
import { ApiKeyService } from '../services/api-key.service.js';

export class ApiKeyController {
  constructor(private readonly apiKeyService = new ApiKeyService()) {}

  async create(req: Request, res: Response): Promise<void> {
    const { name, serviceSlug } = matchedData(req);
    const { apiKey, key } = await this.apiKeyService.create(res.locals.userId, name, serviceSlug); // el userId sale del token

    // Campo por campo: key también trae el keyHash
    const { _id, keyPrefix, status, rateLimitPerMin, createdAt } = key;
    res.status(201).json({
      message: 'API Key creada',
      apiKey,
      keyInfo: { _id, name: key.name, serviceSlug: key.serviceSlug, keyPrefix, status, rateLimitPerMin, createdAt },
    });
  }

  async list(_req: Request, res: Response): Promise<void> {
    res.json(await this.apiKeyService.list(res.locals.userId));
  }

  async revoke(req: Request<{ id: string }>, res: Response): Promise<void> {
    await this.apiKeyService.revoke(res.locals.userId, req.params.id);
    res.json({ message: 'API Key revocada' });
  }
}
