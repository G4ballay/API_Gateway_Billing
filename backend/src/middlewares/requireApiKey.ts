import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/AppError.js';
import { authenticateKey } from '../services/apiKeys.service.js';

export const requireApiKey = async (
  req: Request<{ slug: string }>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const apiKey = req.get('x-api-key');
  if (!apiKey) throw new AppError(401, 'Falta el header X-API-Key');

  const { key, service } = await authenticateKey(apiKey, req.params.slug);
  res.locals.apiKey = key;
  res.locals.service = service;
  next();
};