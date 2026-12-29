import { isValidObjectId, Model, QueryFilter } from 'mongoose';

const PAGE_SIZE = 20;

interface PageOptions {
  before?: unknown; // el cursor, tal como llega en req.query
  select?: string; // qué campos devolver
}

// Del más nuevo al más viejo. Devuelve null si el cursor no es válido
export const paginate = async <T>(
  model: Model<T>,
  filter: QueryFilter<T>,
  { before, select = '' }: PageOptions = {}
) => {
  if (before !== undefined && (typeof before !== 'string' || !isValidObjectId(before))) {
    return null;
  }

  const query = model.find(filter).select(select).sort({ _id: -1 }).limit(PAGE_SIZE + 1);
  if (before) query.where({ _id: { $lt: before } }); // los anteriores al último que ya vio

  const found = await query; // trae uno de más, para saber si hay otra página
  const items = found.slice(0, PAGE_SIZE);
  const nextCursor = found.length > PAGE_SIZE ? items.at(-1)!._id : null;

  return { items, nextCursor };
};