import { Request, Response, NextFunction } from 'express';
import { ApiKeyModel } from '../models/ApiKey.js';
import { ServiceModel } from '../models/Service.js';
import { hashApiKey } from '../utils/apiKey.js';

export const requireApiKey = async (
  req: Request<{ slug: string }>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const apiKey = req.get('x-api-key');

  if (!apiKey) {
    res.status(401).json({ error: 'Falta el header X-API-Key' });
    return;
  }

  const key = await ApiKeyModel.findOne({
    keyHash: hashApiKey(apiKey),
    status: 'active',
  });

  if (!key) {
    res.status(401).json({ error: 'API Key inválida o revocada' });
    return;
  }

  if (key.serviceSlug !== req.params.slug) {
    res.status(403).json({ error: 'Esta API Key no sirve para este servicio' });
    return;
  }

  // Habilitado, o deshabilitado pero todavía dentro del plazo
  const service = await ServiceModel.findOne({
    slug: key.serviceSlug,
    $or: [{ enabled: true }, { keysRevokeAt: { $gt: new Date() } }],
  });

  if (!service) {
    res.status(404).json({ error: 'Servicio no disponible' });
    return;
  }

  res.locals.apiKey = key;
  res.locals.service = service;
  next();
};