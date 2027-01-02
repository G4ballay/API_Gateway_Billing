import 'dotenv/config';
import { randomUUID } from 'crypto';
import mongoose from 'mongoose';
import { PaymentModel } from '../repositories/mongo/models/payment.model.js';
import { UserModel } from '../repositories/mongo/models/user.model.js';
import { PaymentService } from '../services/payment.service.js';

const payments = new PaymentService();

const probar = async (): Promise<void> => {
  await mongoose.connect(process.env.MONGO_URI || '');

  // Un usuario y un pago pendiente, solo para esta prueba
  const user = await UserModel.create({
    email: `prueba-${randomUUID()}@ejemplo.com`,
    passwordHash: 'no-se-usa',
    creditsBalance: 0,
  });
  const payment = await PaymentModel.create({
    userId: user._id,
    packId: 'chico',
    credits: 100,
    amount: 100_000,
  });

  try {
    // Como si llegaran diez avisos del mismo pago a la vez
    const resultados = await Promise.all(
      Array.from({ length: 10 }, () => payments.approve(payment.id))
    );
    const saldo = (await UserModel.findById(user._id))?.creditsBalance;

    console.log('Acreditaron:', resultados.filter(Boolean).length, 'de 10 | saldo:', saldo);
  } finally {
    await PaymentModel.deleteOne({ _id: payment._id });
    await UserModel.deleteOne({ _id: user._id });
    await mongoose.disconnect();
  }
};

probar();
