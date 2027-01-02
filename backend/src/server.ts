import 'dotenv/config';
import http from 'http';
import app from './app.js';
import { redis } from './config/redis.js';
import { startJobs } from './jobs/index.js';
import { startSocket } from './socket/index.js';
import { connectDB } from './utils/database.utils.js';
import { errorText } from './utils/error.utils.js';


const PORT = Number(process.env.PORT) || 4000;
const HOST = process.env.HOST || '0.0.0.0';

const server = http.createServer(app);

// Sin await: si Redis está caído, el servidor arranca igual y sigue reintentando
redis.connect().catch(() => {});

connectDB()
  .then(() => {
    server.listen(PORT, HOST, () => {
      console.log(`🚀 Servidor corriendo en http://${HOST}:${PORT}`);
      startJobs();
      startSocket(server);
    });
  })
  .catch((error) => {
    console.error('❌ Error crítico: No se pudo conectar a MongoDB.', errorText(error));
    process.exit(1);
  });