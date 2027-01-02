import { logger } from '../config/logger.js';
import { upstreamDuration } from '../config/metrics.js';
import { LOW_CREDITS } from '../config/notifications.js';
import { Service } from '../domain/service.js';
import { UpstreamError } from '../errors/domain.errors.js';
import { withSpan } from '../utils/span.utils.js';
import { CreditService } from './credit.service.js';
import { NotificationService } from './notification.service.js';

interface GatewayRequest {
  method: string;
  path: string; // lo que sigue a /gateway/<slug>, por ejemplo "/analizar?x=1"
  contentType?: string;
  body: unknown;
}

interface PaidRequest {
  userId: string;
  usageId: string;
  balance: number;
}

export class GatewayService {
  constructor(
    private readonly credits = new CreditService(),
    private readonly notifications = new NotificationService()
  ) {}

  // El cobro ya está hecho: acá se confirma si el servicio respondió, o se reintegra si falló
  async forward(service: Service, charge: PaidRequest, request: GatewayRequest) {
    try {
      const response = await withSpan('llamar al servicio', { 'gateway.service': service.slug }, () =>
        this.call(service, request)
      );
      await this.credits.confirm(charge.usageId); // antes de responder: si falla, se reintegra

      if (charge.balance <= LOW_CREDITS) {
        // Sin await: el cliente no espera por el aviso, y si falla recibe igual su respuesta
        this.notifications
          .notifyLowCredits(charge.userId)
          .catch((error) => logger.error({ err: error }, 'Aviso de pocos créditos'));
      }
      return response;
    } catch (error) {
      // El servicio falló: el cliente no paga por eso
      await this.credits.refund(charge.usageId);
      logger.error({ err: error, service: service.slug }, 'El servicio falló')
      throw new UpstreamError('El servicio no respondió. No se cobraron créditos.');
    }
  }

  private async call(service: Service, { method, path, contentType, body }: GatewayRequest) {
    const start = performance.now();
    const upstream = await fetch(`${service.targetUrl}${path}`, {
      method,
      headers: { 'content-type': contentType ?? 'application/octet-stream' },
      body: Buffer.isBuffer(body) && body.length > 0 ? new Uint8Array(body) : undefined,
      redirect: 'manual',
      signal: AbortSignal.timeout(10_000), // no esperar para siempre
    });

    if (upstream.status >= 500) throw new Error(`El servicio respondió ${upstream.status}`);

    const responseBody = Buffer.from(await upstream.arrayBuffer());
    upstreamDuration.record((performance.now() - start) / 1000, { service: service.slug });

    return {
      status: upstream.status,
      contentType: upstream.headers.get('content-type') ?? 'application/octet-stream',
      body: responseBody,
    };
  }
}
