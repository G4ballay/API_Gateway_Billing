import { Model, QueryFilter } from 'mongoose';

const PAGE_SIZE = 10;

interface PageOptions {
  page?: unknown; // el número de página, tal como llega en req.query
  select?: string; // qué campos devolver
}

// Del más nuevo al más viejo
export const paginate = async <T>(
  model: Model<T>,
  filter: QueryFilter<T>,
  { page, select = '' }: PageOptions = {}
) => {
  const total = await model.countDocuments(filter);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  // Entre 1 y la última: "abc", -3 o 999 no rompen nada
  const requested = Math.trunc(Number(page)) || 1;
  const current = Math.min(Math.max(requested, 1), totalPages);

  const items = await model
    .find(filter)
    .select(select)
    .sort({ _id: -1 })
    .skip((current - 1) * PAGE_SIZE) // saltea las páginas anteriores
    .limit(PAGE_SIZE);

  return { items, page: current, totalPages, total };
};