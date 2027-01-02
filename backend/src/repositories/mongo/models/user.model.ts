import { Schema, model } from 'mongoose';
import { Role } from '../../../enums/role.enum.js';

const UserSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    username: {
      type: String,
      unique: true,
      sparse: true, // el índice ignora a quienes todavía no tienen usuario
      lowercase: true,
      trim: true,
    },
    firstName: {
      type: String,
      trim: true,
    },
    lastName: {
      type: String,
      trim: true,
    },
    dni: {
      type: String,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    sessionVersion: {
      type: Number,
      default: 0, // sube con cada cambio de contraseña
    },
    creditsBalance: {
      type: Number,
      default: 100, // Les regalamos 100 créditos iniciales de prueba
    },
    lowCreditsNotified: {
      type: Boolean,
      default: false, // ya se avisó que quedan pocos créditos
    },
    role: {
      type: String,
      enum: Object.values(Role),
      default: Role.USER,
    },
  },
  { timestamps: true }
);

export const UserModel = model('User', UserSchema);
