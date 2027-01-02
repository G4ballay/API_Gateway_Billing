import { Request, Response, NextFunction } from 'express';
import { CreditService } from '../services/credit.service.js';
import { withSpan } from '../utils/span.utils.js';

const creditService = new CreditService();

export const chargeRequest = async (
  _req: Request<{ slug: string }>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { apiKey, service } = res.locals;
  
  const attributes = {
    'gateway.service': service.slug,
    'gateway.user_id': apiKey.userId,
    'gateway.api_key_id': apiKey._id,
    'gateway.credits': service.costPerCall,
  };

  const charge = await withSpan('cobrar créditos', attributes, async (span) => {
    const result = await creditService.charge({
      userId: apiKey.userId,
      apiKeyId: apiKey._id,
      serviceSlug: service.slug,
      credits: service.costPerCall,
    });
    span.setAttribute('gateway.charged', result !== null);
    return result;
  });

  if (!charge) {
    res.status(402).json({ error: 'Créditos insuficientes', cost: service.costPerCall });
    return;
  }

  res.locals.creditsBalance = charge.balance;
  res.locals.usageId = charge.usageId; // por si hay que reintegrar
  next();
};
