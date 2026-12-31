import { Schema, model, Document } from 'mongoose';

export interface IUser extends Document {
  email: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  dni?: string;
  passwordHash: string;
  sessionVersion: number;
  creditsBalance: number;
  lowCreditsNotified: boolean;
  role: 'user' | 'admin';
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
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
      enum: ['user', 'admin'],
      default: 'user',
    },
  },
  { timestamps: true }
);

export const UserModel = model<IUser>('User', UserSchema);