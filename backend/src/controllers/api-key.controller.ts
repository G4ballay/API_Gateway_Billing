import { Request, Response } from 'express';
import * as apiKeys from '../services/api-key.service.js';
import { parseNewKey } from '../middlewares/validations/api-key.validations.middleware.js';

export const createKey = async (req: Request, res: Response): Promise<void> => {
  const { name, serviceSlug } = parseNewKey(req.body);
  const { apiKey, key } = await apiKeys.createKey(res.locals.userId, name, serviceSlug); // el userId sale del token

  res.status(201).json({
    message: 'API Key creada',
    apiKey,
    keyInfo: {
      _id: key._id,
      name: key.name,
      serviceSlug: key.serviceSlug,
      keyPrefix: key.keyPrefix,
      status: key.status,
      rateLimitPerMin: key.rateLimitPerMin,
      createdAt: key.createdAt,
    },
  });
};

export const listKeys = async (_req: Request, res: Response): Promise<void> => {
  res.json(await apiKeys.listKeys(res.locals.userId));
};

export const revokeKey = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
  await apiKeys.revokeKey(res.locals.userId, req.params.id);
  res.json({ message: 'API Key revocada' });
};