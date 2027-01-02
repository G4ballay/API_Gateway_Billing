import 'dotenv/config';
import { randomUUID } from 'crypto';
import mongoose, { Types } from 'mongoose';
import { CreditUsageModel } from '../repositories/mongo/models/credit-usage.model.js';
import { UserModel } from '../repositories/mongo/models/user.model.js';
import { CreditService } from '../services/credit.service.js';

const credits = new CreditService();

const probar = async (): Promise<void> => {
  await mongoose.connect(process.env.MONGO_URI || '');

  // Un usuario con 10 créditos, solo para esta prueba
  const user = await UserModel.create({
    email: `prueba-${randomUUID()}@ejemplo.com`,
    passwordHash: 'no-se-usa',
    creditsBalance: 10,
  });
  const saldo = async () => (await UserModel.findById(user._id))?.creditsBalance;

  try {
    // 20 pedidos a la vez de 1 crédito: solo alcanza para 10
    const cobros = await Promise.all(
      Array.from({ length: 20 }, () =>
        credits.charge({
          userId: user.id,
          apiKeyId: new Types.ObjectId().toString(),
          serviceSlug: 'texto',
          credits: 1,
        })
      )
    );
    const cobrados = cobros.filter((cobro) => cobro !== null);
    const registros = await CreditUsageModel.countDocuments({ userId: user._id });
    console.log('Cobrados:', cobrados.length, '| registros:', registros, '| saldo:', await saldo());

    // El mismo cobro reintegrado cinco veces a la vez: vale una sola
    const usageId = cobrados[0]!.usageId;
    const reintegros = await Promise.all(Array.from({ length: 5 }, () => credits.refund(usageId)));
    console.log('Reintegros:', reintegros.filter(Boolean).length, 'de 5 | saldo:', await saldo());
    
    // Uno confirmado y uno colgado, los dos de hace una hora: solo vuelve el colgado
    await credits.confirm(cobrados[1]!.usageId);
    await CreditUsageModel.collection.updateMany(
      { _id: { $in: [cobrados[1]!, cobrados[2]!].map((cobro) => new Types.ObjectId(cobro.usageId)) } },
      { $set: { createdAt: new Date(Date.now() - 3_600_000) } }
    );
    await credits.refundStuck();
    console.log('Después de la limpieza | saldo:', await saldo());
  } finally {
    await CreditUsageModel.deleteMany({ userId: user._id });
    await UserModel.deleteOne({ _id: user._id });
    await mongoose.disconnect();
  }
};

probar();
