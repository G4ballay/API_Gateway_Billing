import mongoose, { Document, Model, QueryFilter, Types } from 'mongoose';
import { AdminActionModel, IAdminAction } from '../repositories/mongo/models/admin-action.model.js';
import { paginate } from '../repositories/mongo/paginate.js';

export interface Admin {
  id: Types.ObjectId;
  email: string;
}

interface LogInfo {
  admin: Admin;
  action: IAdminAction['action'];
  entity: IAdminAction['entity'];
}

type Named = Document & { name: string };

// Aplica los valores, y guarda el documento y su registro en la misma transacción
const saveWithLog = async <T extends Named>(
  doc: T,
  values: Partial<T>,
  log: LogInfo,
  session: mongoose.ClientSession
): Promise<T> => {
  const before = doc.isNew ? {} : doc.toObject();
  doc.set(values);

  // Mongoose sabe qué campos cambiaron de verdad
  const changes = doc.modifiedPaths().map((field) => ({
    field,
    from: (before as Record<string, unknown>)[field],
    to: doc.get(field),
  }));

  if (changes.length === 0) return doc; // apretó Guardar sin tocar nada

  await doc.save({ session });
  await new AdminActionModel({
    adminId: log.admin.id,
    adminEmail: log.admin.email,
    action: log.action,
    entity: log.entity,
    entityId: doc._id,
    entityName: doc.name,
    changes,
  }).save({ session });

  return doc;
};

export const createWithLog = <T extends Named>(model: Model<T>, values: Partial<T>, log: LogInfo): Promise<T> =>
  mongoose.connection.transaction((session) =>
    saveWithLog(new model() as unknown as T, values, log, session)
  );

// Devuelve null si ningún documento cumple el filtro
export const updateWithLog = <T extends Named>(
  model: Model<T>,
  filter: QueryFilter<T>,
  values: Partial<T>,
  log: LogInfo,
  afterSave?: (doc: T, session: mongoose.ClientSession) => Promise<void> // corre en la misma transacción
): Promise<T | null> =>
  mongoose.connection.transaction(async (session) => {
    const doc = await model.findOne(filter).session(session);
    if (!doc) return null;

    const saved = await saveWithLog(doc as unknown as T, values, log, session);
    await afterSave?.(saved, session);
    return saved;
  });

export const listActions = (page: unknown) => paginate(AdminActionModel, {}, { page });
