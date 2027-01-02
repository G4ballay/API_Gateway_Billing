import { Schema, model } from 'mongoose';
import { AdminActionType, AdminEntity } from '../../../enums/admin-action.enum.js';

const AdminActionSchema = new Schema(
  {
    adminId: { type: Schema.Types.ObjectId, ref: 'User' }, // quién
    adminEmail: { type: String, required: true }, // copiado: el que tenía en ese momento
    action: { type: String, enum: Object.values(AdminActionType), required: true }, // qué hizo
    entity: { type: String, enum: Object.values(AdminEntity), required: true }, // sobre qué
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

export const AdminActionModel = model('AdminAction', AdminActionSchema);
