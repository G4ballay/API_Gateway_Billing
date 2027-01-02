import 'dotenv/config';
import { createClient } from 'redis';
import { logger } from './logger.js';

export const redis = createClient({
  url: process.env.REDIS_URL || 'redis://127.0.0.1:6379',
});

// Obligatorio: sin este listener, un corte de Redis tira abajo todo el proceso
redis.on('error', (error) => {
  logger.error({ err: error }, 'Redis')
});

redis.on('ready', () => {
  logger.info('⚡ Conectado a Redis')
});