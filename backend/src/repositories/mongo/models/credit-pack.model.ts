import { Schema, model } from 'mongoose';

const integer = { validator: Number.isInteger, message: 'Tiene que ser un número entero' };

const CreditPackSchema = new Schema(
  {
    name: { type: String, required: true },
    credits: { type: Number, required: true, min: 1, validate: integer },
    amount: { type: Number, required: true, min: 1, validate: integer }, // en centavos
    enabled: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const CreditPackModel = model('CreditPack', CreditPackSchema);
