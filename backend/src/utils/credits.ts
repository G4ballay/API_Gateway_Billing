import { Types } from 'mongoose';
import { UserModel } from '../models/User.js';

// Devuelve el saldo nuevo, o null si no alcanzaba
export const chargeCredits = async (
  userId: Types.ObjectId,
  amount: number
): Promise<number | null> => {
  const user = await UserModel.findOneAndUpdate(
    { _id: userId, creditsBalance: { $gte: amount } }, // solo si alcanza
    { $inc: { creditsBalance: -amount } }, // y en la misma operación, resta
    { returnDocument: 'after', timestamps: false } // cobrar no es modificar el perfil
  );

  return user ? user.creditsBalance : null;
};

export const refundCredits = async (
  userId: Types.ObjectId,
  amount: number
): Promise<void> => {
  await UserModel.updateOne({ _id: userId }, { $inc: { creditsBalance: amount } }, { timestamps: false });
};