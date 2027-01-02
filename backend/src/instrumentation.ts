import 'dotenv/config';
import { startNodeSdk } from '@opentelemetry/sdk-node';
import { ExpressInstrumentation, ExpressLayerType } from '@opentelemetry/instrumentation-express';
import { HttpInstrumentation } from '@opentelemetry/instrumentation-http';
import { MongoDBInstrumentation } from '@opentelemetry/instrumentation-mongodb';
import { PinoInstrumentation } from '@opentelemetry/instrumentation-pino';
import { RedisInstrumentation } from '@opentelemetry/instrumentation-redis';
import { RuntimeNodeInstrumentation } from '@opentelemetry/instrumentation-runtime-node';
import { UndiciInstrumentation } from '@opentelemetry/instrumentation-undici';

const sdk = startNodeSdk({
  resourceAttributes: { 'service.name': 'gateway' },
  instrumentations: [
    new HttpInstrumentation(), // pedidos que llegan
    // Sin esto habría un span por cada middleware, casi todos de 0 ms
    new ExpressInstrumentation({ ignoreLayersType: [ExpressLayerType.MIDDLEWARE, ExpressLayerType.ROUTER] }),
    new MongoDBInstrumentation(),
    new RedisInstrumentation({
      requireParentSpan: true,
      // Sin esto, cada span guarda el script Lua entero. args: [script, cantidad de claves, clave, ...]
      dbStatementSerializer: (command, args) => (command === 'EVAL' ? `EVAL ${args[2]}` : command),
    }),
    new UndiciInstrumentation(), // el fetch hacia los servicios
    new PinoInstrumentation(), // los logs del paso 3
    new RuntimeNodeInstrumentation(), // memoria y event loop
  ],
});

// Lo que todavía no se envió se manda antes de salir
export const stopTelemetry = (): Promise<void> => sdk.shutdown().catch(() => {});

const exit = async (): Promise<void> => {
  await stopTelemetry();
  process.exit(0);
};
process.once('SIGTERM', exit);
process.once('SIGINT', exit);