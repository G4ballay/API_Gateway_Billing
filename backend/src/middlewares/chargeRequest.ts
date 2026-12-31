import { Request, Response, NextFunction } from 'express';
import { chargeCredits } from '../services/credits.service.js';

export const chargeRequest = async (
  _req: Request<{ slug: string }>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { apiKey, service } = res.locals;
  const charge = await chargeCredits({
    userId: apiKey.userId,
    apiKeyId: apiKey._id,
    serviceSlug: service.slug,
    credits: service.costPerCall,
  });

  if (!charge) {
    res.status(402).json({ error: 'Créditos insuficientes', cost: service.costPerCall });
    return;
  }

  res.locals.creditsBalance = charge.balance;
  res.locals.usageId = charge.usageId; // por si hay que reintegrar
  next();
};