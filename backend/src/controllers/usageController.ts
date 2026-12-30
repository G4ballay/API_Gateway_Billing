import { Request, Response } from 'express';
import { CreditUsageModel, ICreditUsage  } from '../models/CreditUsage.js';
import { paginate } from '../utils/paginate.js';
import { isValidObjectId, QueryFilter } from 'mongoose';

// Arma el filtro con lo que llegó en la URL. Devuelve null si algo no es válido
const parseFilter = (query: Request['query'], userId: string): QueryFilter<ICreditUsage> | null => {
  const { serviceSlug, apiKeyId, from, to } = query;
  const filter: QueryFilter<ICreditUsage> = { userId }; // siempre: cada uno ve solo lo suyo

  if (serviceSlug !== undefined) {
    if (typeof serviceSlug !== 'string') return null;
    filter.serviceSlug = serviceSlug;
  }

  if (apiKeyId !== undefined) {
    if (typeof apiKeyId !== 'string' || !isValidObjectId(apiKeyId)) return null;
    filter.apiKeyId = apiKeyId;
  }

  if (from !== undefined || to !== undefined) {
    const start = new Date(String(from));
    const end = new Date(String(to));
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return null;
    filter.createdAt = { $gte: start, $lt: end }; // incluye el inicio, no el final
  }

  return filter;
};

export const listUsage = async (req: Request, res: Response): Promise<void> => {
  const filter = parseFilter(req.query, res.locals.userId);

  if (!filter) {
    res.status(400).json({ error: 'Los filtros no son válidos' });
    return;
  }

  res.json(
    await paginate(CreditUsageModel, filter, {
      page: req.query.page,
      select: 'serviceSlug apiKeyId credits status createdAt',
    })
  );
};