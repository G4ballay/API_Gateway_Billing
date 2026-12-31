import http from 'http';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import app from './app.js';
import { redis } from './config/redis.js';
import { startPaymentCleanup } from './jobs/cleanupPayment.js';
import { startUsageCleanup } from './jobs/cleanupUsage.js';
import { startKeyRevocation } from './jobs/revokeKeys.js';
import { startSocket } from './websocket/socket.js';
import { startEmailSender } from './jobs/sendEmails.js';


dotenv.config();

const PORT = Number(process.env.PORT) || 4000;
const HOST = process.env.HOST || '0.0.0.0';

const server = http.createServer(app);
// Sin await: si Redis está caído, el servidor arranca igual y sigue reintentando
redis.connect().catch(() => {});

// Conexión a MongoDB e inicio del servidor
mongoose
  .connect(process.env.MONGO_URI || '', {
    serverSelectionTimeoutMS: 5000, // Hace que falle rápido (5s) si Docker está caído
  })
  .then(async () => {
    // 📌 FORZAR PING REAL A MONGODB
    if (!mongoose.connection.db) {
      throw new Error('La instancia de la base de datos no está disponible');
    }
    
    await mongoose.connection.db.admin().ping();
    console.log('⚡ Conexión verificada exitosamente con MongoDB');

    server.listen(PORT, HOST, () => {
      console.log(`🚀 Servidor corriendo en http://${HOST}:${PORT}`);
      startPaymentCleanup();
      startUsageCleanup();
      startKeyRevocation();
      startSocket(server);
      startEmailSender();
    });
  })
  .catch((err) => {
    console.error('❌ Error crítico: No se pudo conectar a MongoDB.', err.message);
    process.exit(1); // Detiene la ejecución del proceso Node si la DB está caída
  });