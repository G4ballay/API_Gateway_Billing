import mongoose from 'mongoose';
import { logger } from '../config/logger.js';

export const connectDB = async (): Promise<void> => {
  await mongoose.connect(process.env.MONGO_URI || '', {
    serverSelectionTimeoutMS: 5000, // falla rápido si Docker está caído
  });
  await mongoose.connection.db!.admin().ping(); // la prueba de que contesta de verdad
  logger.info('⚡ Conexión verificada exitosamente con MongoDB')
};
