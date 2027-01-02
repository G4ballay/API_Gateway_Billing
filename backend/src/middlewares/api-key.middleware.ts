import { Request, Response, NextFunction } from 'express';
import { UnauthorizedError } from '../errors/domain.errors.js';
import { ApiKeyService } from '../services/api-key.service.js';

const apiKeyService = new ApiKeyService();

export const requireApiKey = async (
  req: Request<{ slug: string }>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const apiKey = req.get('x-api-key');
  if (!apiKey) throw new UnauthorizedError('Falta el header X-API-Key');

  const { key, service } = await apiKeyService.authenticate(apiKey, req.params.slug);
  res.locals.apiKey = key;
  res.locals.service = service;
  next();
};
