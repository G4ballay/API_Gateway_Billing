import { Request, Response, NextFunction } from 'express';
import { CreditService } from '../services/credit.service.js';

const creditService = new CreditService();

export const chargeRequest = async (
  _req: Request<{ slug: string }>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { apiKey, service } = res.locals;
  const charge = await creditService.charge({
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
