import { Model } from 'mongoose';
import { Page } from '../../domain/page.js';
import { toPlain } from './to-plain.js';

const PAGE_SIZE = 10;

// Del más nuevo al más viejo
export const paginate = async <T>(
  model: Model<any>,
  filter: Record<string, unknown>,
  requested: number, // tal como llegó en la URL: puede ser NaN, negativo o enorme
  select = '' // qué campos devolver
): Promise<Page<T>> => {
  const total = await model.countDocuments(filter);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(Math.max(requested || 1, 1), totalPages); // siempre entre 1 y la última

  const docs = await model
    .find(filter)
    .select(select)
    .sort({ _id: -1 })
    .skip((page - 1) * PAGE_SIZE) // saltea las páginas anteriores
    .limit(PAGE_SIZE);

  return { items: docs.map((doc) => toPlain<T>(doc)), page, totalPages, total };
};
