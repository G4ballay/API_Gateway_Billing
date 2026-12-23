import 'dotenv/config';
import { createClient } from 'redis';

export const redis = createClient({
  url: process.env.REDIS_URL || 'redis://127.0.0.1:6379',
});

// Obligatorio: sin este listener, un corte de Redis tira abajo todo el proceso
redis.on('error', (error) => {
  console.error('Redis:', error.code ?? error.message);
});

redis.on('ready', () => {
  console.log('⚡ Conectado a Redis');
});