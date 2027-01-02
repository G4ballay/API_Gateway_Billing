import 'dotenv/config';
import mongoose from 'mongoose';
import { Role } from '../enums/role.enum.js';
import { UserModel } from '../repositories/mongo/models/user.model.js';

// Uso: npm run make-admin -- tu@email.com
const makeAdmin = async (): Promise<void> => {
  const email = process.argv[2]?.toLowerCase();
  if (!email) throw new Error('Falta el email: npm run make-admin -- tu@email.com');

  await mongoose.connect(process.env.MONGO_URI || '');
  const user = await UserModel.findOneAndUpdate({ email }, { $set: { role: Role.ADMIN } });
  await mongoose.disconnect();

  if (!user) throw new Error(`No hay ninguna cuenta con el email ${email}`);
  console.log(`${email} ahora es administrador`);
};

makeAdmin().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
