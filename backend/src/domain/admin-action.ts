import { AdminActionType, AdminEntity } from '../enums/admin-action.enum.js';

export interface Change {
  field: string;
  from?: unknown; // vacío cuando el dato no existía
  to: unknown;
}

export interface AdminAction {
  _id: string;
  adminId?: string; // vacío cuando se hizo desde la consola
  adminEmail: string;
  action: AdminActionType;
  entity: AdminEntity;
  entityId: string;
  entityName: string;
  changes: Change[];
  createdAt: Date;
}

export type NewAdminAction = Omit<AdminAction, '_id' | 'createdAt'>;

// Quién está haciendo el cambio
export interface Admin {
  id: string;
  email: string;
}

// Compara dos fechas por su valor: dos objetos Date distintos nunca son ===
const same = (a: unknown, b: unknown): boolean =>
  a instanceof Date && b instanceof Date ? a.getTime() === b.getTime() : a === b;

// Qué campos cambiaron de verdad. Sin before, es un alta: cuentan todos
export const changesBetween = <T extends object>(before: T | null, values: Partial<T>): Change[] =>
  (Object.keys(values) as (keyof T & string)[])
    .filter((field) => !before || !same(before[field], values[field]))
    .map((field) => ({ field, from: before?.[field], to: values[field] }));
