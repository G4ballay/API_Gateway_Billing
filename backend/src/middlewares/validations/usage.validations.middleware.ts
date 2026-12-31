import { Request } from 'express';
import { isValidObjectId, QueryFilter } from 'mongoose';
import { AppError } from '../../errors/domain.errors.js';
import { ICreditUsage } from '../../repositories/mongo/models/credit-usage.model.js';

const invalid = () => new AppError(400, 'Los filtros no son válidos');

// Arma el filtro con lo que llegó en la URL
export const parseUsageFilter = (query: Request['query']): QueryFilter<ICreditUsage> => {
  const { serviceSlug, apiKeyId, from, to } = query;
  const filter: QueryFilter<ICreditUsage> = {};

  if (serviceSlug !== undefined) {
    if (typeof serviceSlug !== 'string') throw invalid();
    filter.serviceSlug = serviceSlug;
  }

  if (apiKeyId !== undefined) {
    if (typeof apiKeyId !== 'string' || !isValidObjectId(apiKeyId)) throw invalid();
    filter.apiKeyId = apiKeyId;
  }

  if (from !== undefined || to !== undefined) {
    const start = new Date(String(from));
    const end = new Date(String(to));
    if (isNaN(start.getTime()) || isNaN(end.getTime())) throw invalid();
    filter.createdAt = { $gte: start, $lt: end }; // incluye el inicio, no el final
  }

  return filter;
};