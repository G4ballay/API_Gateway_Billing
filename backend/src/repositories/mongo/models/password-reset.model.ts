import { Schema, model } from 'mongoose';

const PasswordResetSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true }, // un solo link vivo por cuenta
  email: { type: String, required: true }, // a dónde se mandó
  tokenHash: { type: String, required: true, unique: true }, // el token completo solo viaja en el mail
  requestedAt: { type: Date, required: true },
  expiresAt: { type: Date, required: true },
});

// MongoDB borra solo cada documento cuando pasa su expiresAt
PasswordResetSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const PasswordResetModel = model('PasswordReset', PasswordResetSchema);
