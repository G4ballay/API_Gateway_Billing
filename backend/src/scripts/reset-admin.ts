import 'dotenv/config';
import mongoose from 'mongoose';
import os from 'os';
import { PasswordService } from '../services/password.service.js';

// Uso: npm run reset-admin -- tu@email.com
const resetAdmin = async (): Promise<void> => {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email) throw new Error('Falta el email: npm run reset-admin -- tu@email.com');

  await mongoose.connect(process.env.MONGO_URI || '');
  const password = await new PasswordService().resetAdminPassword(email, `consola (${os.userInfo().username})`);
  await mongoose.disconnect();

  console.log(`Contraseña nueva de ${email}: ${password}`);
  console.log('Guardala ahora: no se puede volver a ver.');
};

resetAdmin().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
