import mongoose, { QueryFilter, Types } from 'mongoose';
import { CreditUsageModel, ICreditUsage } from '../repositories/mongo/models/credit-usage.model.js';
import { UserModel } from '../repositories/mongo/models/user.model.js';
import { paginate } from '../repositories/mongo/paginate.js';

interface Charge {
  userId: Types.ObjectId;
  apiKeyId: Types.ObjectId;
  serviceSlug: string;
  credits: number;
}

// Devuelve el saldo nuevo y el id del registro, o null si no alcanzaba
export const chargeCredits = async (
  charge: Charge
): Promise<{ balance: number; usageId: Types.ObjectId } | null> => {
  return mongoose.connection.transaction(async (session) => {
    // 1. Descuenta, solo si alcanza
    const user = await UserModel.findOneAndUpdate(
      { _id: charge.userId, creditsBalance: { $gte: charge.credits } },
      { $inc: { creditsBalance: -charge.credits } },
      { session, returnDocument: 'after', timestamps: false } // cobrar no es modificar el perfil
    );

    if (!user) return null;

    // 2. Lo anota, en la misma transacción
    const usage = new CreditUsageModel(charge);
    await usage.save({ session });

    return { balance: user.creditsBalance, usageId: usage._id as Types.ObjectId };
  });
};

// Devuelve true si esta llamada reintegró, false si ya estaba reintegrado
export const refundCredits = async (usageId: Types.ObjectId): Promise<boolean> => {
  return mongoose.connection.transaction(async (session) => {
    // 1. Marca el registro, solo si todavía figura como cobrado
    const usage = await CreditUsageModel.findOneAndUpdate(
      { _id: usageId, status: 'pending' },
      { $set: { status: 'refunded' } },
      { session }
    );

    if (!usage) return false;

    // 2. Devuelve lo que dice el registro, no el precio actual del servicio
    await UserModel.updateOne(
      { _id: usage.userId },
      { $inc: { creditsBalance: usage.credits } },
      { session, timestamps: false }
    );

    return true;
  });
};

export const confirmCharge = async (usageId: Types.ObjectId): Promise<void> => {
  // Un solo documento: no hace falta transacción
  await CreditUsageModel.updateOne(
    { _id: usageId, status: 'pending' },
    { $set: { status: 'charged' } }
  );
};

export const listUsage = (userId: string, filter: QueryFilter<ICreditUsage>, page: unknown) =>
  paginate(CreditUsageModel, { ...filter, userId }, { // userId al final: cada uno ve solo lo suyo
    page,
    select: 'serviceSlug apiKeyId credits status createdAt',
  });