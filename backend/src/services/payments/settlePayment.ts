import mongoose from 'mongoose';
import { PaymentModel } from '../../repositories/mongo/models/payment.model.js';
import { UserModel } from '../../repositories/mongo/models/user.model.js';

// Devuelve true si esta llamada acreditó, false si ya estaba acreditado
export const approvePayment = async (paymentId: string): Promise<boolean> => {
  return mongoose.connection.transaction(async (session) => {
    // 1. Pasa a aprobado, solo si todavía no lo estaba
    const payment = await PaymentModel.findOneAndUpdate(
      { _id: paymentId, status: { $ne: 'approved' } },
      { $set: { status: 'approved' } },
      { session, returnDocument: 'after' }
    );

    if (!payment) return false;

    // 2. Acredita, en la misma transacción
    const result = await UserModel.updateOne(
      { _id: payment.userId },
            { $inc: { creditsBalance: payment.credits }, $set: { lowCreditsNotified: false } },
      { session, timestamps: false }
    );

    // Lanzar un error deshace también el paso 1
    if (result.matchedCount === 0) throw new Error('El usuario del pago no existe');

    return true;
  });
};

export const rejectPayment = async (paymentId: string): Promise<void> => {
  // Un solo documento: no hace falta transacción
  await PaymentModel.updateOne({ _id: paymentId, status: 'pending' }, { $set: { status: 'rejected' } });
};

// Cierra un pago que no se cobró. Si ya no está pendiente, no hace nada
export const closePayment = async (
  paymentId: string,
  status: 'rejected' | 'expired'
): Promise<void> => {
  // Un solo documento: no hace falta transacción
  await PaymentModel.updateOne({ _id: paymentId, status: 'pending' }, { $set: { status } });
};