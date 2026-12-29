import { Request, Response } from 'express';
import { CreditUsageModel } from '../models/CreditUsage.js';
import { paginate } from '../utils/paginate.js';

export const listUsage = async (req: Request, res: Response): Promise<void> => {
  const page = await paginate(
    CreditUsageModel,
    { userId: res.locals.userId }, // cada uno ve solo lo suyo
    { before: req.query.before, select: 'serviceSlug credits status createdAt' }
  );

  if (!page) {
    res.status(400).json({ error: 'El cursor no es válido' });
    return;
  }

  res.json(page);
};