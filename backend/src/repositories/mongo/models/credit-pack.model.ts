import { Schema, model, Document } from 'mongoose';

export interface ICreditPack extends Document {
  name: string;
  credits: number;
  amount: number;
  enabled: boolean;
}

const integer = { validator: Number.isInteger, message: 'Tiene que ser un número entero' };

const CreditPackSchema = new Schema<ICreditPack>(
  {
    name: { type: String, required: true },
    credits: { type: Number, required: true, min: 1, validate: integer },
    amount: { type: Number, required: true, min: 1, validate: integer }, // en centavos
    enabled: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const CreditPackModel = model<ICreditPack>('CreditPack', CreditPackSchema);