import { metrics } from '@opentelemetry/api';

const meter = metrics.getMeter('gateway');

// Counter: solo sube. Sirve para contar cosas que pasaron
export const gatewayRequests = meter.createCounter('gateway.requests', {
  description: 'Pedidos al gateway, por servicio y resultado',
});

export const creditsMoved = meter.createCounter('gateway.credits', {
  description: 'Créditos cobrados y reintegrados, por servicio',
});

// Histogram: reparte los valores en rangos. Sirve para percentiles
export const upstreamDuration = meter.createHistogram('gateway.upstream.duration', {
  description: 'Lo que tardó el servicio en responder',
  unit: 's',
  advice: { explicitBucketBoundaries: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10] },
});