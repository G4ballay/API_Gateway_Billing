import { Types } from 'mongoose';
import { LOW_CREDITS } from '../config/notifications.js';
import { AppError } from '../errors/domain.errors.js';
import { IService } from '../repositories/mongo/models/service.model.js';
import { confirmCharge, refundCredits } from './credit.service.js';
import { notifyLowCredits } from '../factories/notice.factory.js';

interface GatewayRequest {
  method: string;
  path: string; // lo que sigue a /gateway/<slug>, por ejemplo "/analizar?x=1"
  contentType?: string;
  body: unknown;
}

interface Charge {
  userId: Types.ObjectId;
  usageId: Types.ObjectId;
  balance: number;
}

const callService = async (service: IService, { method, path, contentType, body }: GatewayRequest) => {
  const upstream = await fetch(`${service.targetUrl}${path}`, {
    method,
    headers: { 'content-type': contentType ?? 'application/octet-stream' },
    body: Buffer.isBuffer(body) && body.length > 0 ? new Uint8Array(body) : undefined,
    redirect: 'manual',
    signal: AbortSignal.timeout(10_000), // no esperar para siempre
  });

  if (upstream.status >= 500) throw new Error(`El servicio respondió ${upstream.status}`);

  return {
    status: upstream.status,
    contentType: upstream.headers.get('content-type') ?? 'application/octet-stream',
    body: Buffer.from(await upstream.arrayBuffer()),
  };
};

// El cobro ya está hecho: acá se confirma si el servicio respondió, o se reintegra si falló
export const forwardRequest = async (service: IService, charge: Charge, request: GatewayRequest) => {
  try {
    const response = await callService(service, request);
    await confirmCharge(charge.usageId); // antes de responder: si falla, se reintegra

    if (charge.balance <= LOW_CREDITS) {
      // Sin await: el cliente no espera por el aviso, y si falla recibe igual su respuesta
      notifyLowCredits(charge.userId).catch((error) => console.error('Aviso de pocos créditos:', error));
    }
    return response;
  } catch (error) {
    // El servicio falló: el cliente no paga por eso
    await refundCredits(charge.usageId);
    console.error(`Gateway -> ${service.slug}:`, error);
    throw new AppError(502, 'El servicio no respondió. No se cobraron créditos.');
  }
};