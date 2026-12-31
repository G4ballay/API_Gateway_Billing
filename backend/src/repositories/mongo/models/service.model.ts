import { Schema, model, Document } from 'mongoose';

export interface IService extends Document {
  slug: string;
  name: string;
  description: string;
  targetUrl: string;
  costPerCall: number;
  enabled: boolean;
  keysRevokeAt: Date | null;
}

const ServiceSchema = new Schema<IService>(
  {
    slug: { type: String, required: true, unique: true }, // aparece en la URL: /gateway/<slug>
    name: { type: String, required: true },
    description: { type: String, default: '' },
    targetUrl: { type: String, required: true }, // dirección interna, no se muestra al cliente
    costPerCall: {
      type: Number,
      required: true,
      min: 1,
      validate: { validator: Number.isInteger, message: 'El costo debe ser entero' },
    },
    enabled: { type: Boolean, default: true },
    keysRevokeAt: { type: Date, default: null }, // solo si está deshabilitado: cuándo se revocan sus claves
  },
  { timestamps: true }
);

export const ServiceModel = model<IService>('Service', ServiceSchema);