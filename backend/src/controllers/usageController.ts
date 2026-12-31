import { Request, Response } from 'express';
import { listUsage as findUsage } from '../services/credits.service.js';
import { parseUsageFilter } from '../validators/usage.validator.js';

export const listUsage = async (req: Request, res: Response): Promise<void> => {
  res.json(await findUsage(res.locals.userId, parseUsageFilter(req.query), req.query.page));
};