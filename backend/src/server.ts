import './instrumentation.js';
import http from 'http';
import app from './app.js';
import { redis } from './config/redis.js';
import { startJobs } from './jobs/index.js';
import { startSocket } from './socket/index.js';
import { connectDB } from './utils/database.utils.js';
import { errorText } from './utils/error.utils.js';
import { stopTelemetry } from './instrumentation.js';
import { logger } from './config/logger.js';


const PORT = Number(process.env.PORT) || 4000;
const HOST = process.env.HOST || '0.0.0.0';

const server = http.createServer(app);

// Sin await: si Redis está caído, el servidor arranca igual y sigue reintentando
redis.connect().catch(() => {});

connectDB()
  .then(() => {
    server.listen(PORT, HOST, () => {
      logger.info(`🚀 Servidor corriendo en http://${HOST}:${PORT}`)
      startJobs();
      startSocket(server);
    });
  })
  .catch((error) => {
    logger.fatal({ err: error }, '❌ No se pudo conectar a MongoDB');
    stopTelemetry().finally(() => process.exit(1))
  });