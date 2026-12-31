import { Schema, model, Document, Types } from 'mongoose';

export interface IChange {
  field: string;
  from?: unknown; // vacío cuando el dato no existía
  to: unknown;
}

export interface IAdminAction extends Document {
  adminId: Types.ObjectId;
  adminEmail: string;
  action: 'create' | 'update' | 'disable' | 'enable' | 'reset_password';
  entity: 'service' | 'pack' | 'user';
  entityId: Types.ObjectId;
  entityName: string;
  changes: IChange[];
  createdAt: Date;
}

const AdminActionSchema = new Schema<IAdminAction>(
  {
        adminId: { type: Schema.Types.ObjectId, ref: 'User' }, // quién
    adminEmail: { type: String, required: true }, // copiado: el que tenía en ese momento
    action: { type: String, enum: ['create', 'update', 'disable', 'enable', 'reset_password'], required: true }, // qué hizo
    entity: { type: String, enum: ['service', 'pack', 'user'], required: true }, // sobre qué
    entityId: { type: Schema.Types.ObjectId, required: true },
    entityName: { type: String, required: true }, // copiado, por si después lo renombran
    changes: [
      {
        _id: false,
        field: { type: String, required: true },
        from: Schema.Types.Mixed, // Mixed: puede ser texto, número, fecha...
        to: Schema.Types.Mixed,
      },
    ],
  },
  { timestamps: { createdAt: true, updatedAt: false } } // un historial no se modifica
);

export const AdminActionModel = model<IAdminAction>('AdminAction', AdminActionSchema);