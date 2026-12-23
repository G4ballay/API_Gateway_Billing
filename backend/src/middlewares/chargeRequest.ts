import { Request, Response, NextFunction } from 'express';
import { chargeCredits } from '../utils/credits.js';

export const chargeRequest = async (
  _req: Request<{ slug: string }>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { apiKey, service } = res.locals;
  const balance = await chargeCredits(apiKey.userId, service.costPerCall);

  if (balance === null) {
    res.status(402).json({ error: 'Créditos insuficientes', cost: service.costPerCall });
    return;
  }

  res.locals.creditsBalance = balance;
  next();
};