import { Request, Response } from 'express';
import { listUsage as findUsage } from '../services/credit.service.js';
import { parseUsageFilter } from '../middlewares/validations/usage.validations.middleware.js';

export const listUsage = async (req: Request, res: Response): Promise<void> => {
  res.json(await findUsage(res.locals.userId, parseUsageFilter(req.query), req.query.page));
};