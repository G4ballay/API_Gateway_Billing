import { Types } from 'mongoose';

// Pasa un documento de Mongoose a un objeto común, con los ids como texto
export const toPlain = <T>(doc: { toObject(): object }): T => {
  const entries = Object.entries(doc.toObject()).map(([field, value]) => [
    field,
    value instanceof Types.ObjectId ? String(value) : value,
  ]);
  return Object.fromEntries(entries) as T;
};
