import { Request, Response } from 'express';
import { confirmCharge, refundCredits } from '../utils/credits.js';
import { LOW_CREDITS } from '../config/notifications.js';
import { notifyLowCredits } from '../utils/notice.js';

export const proxyRequest = async (
  req: Request<{ slug: string }>,
  res: Response
): Promise<void> => {
  const { apiKey, service, creditsBalance, usageId } = res.locals;

  try {
    // req.url ya viene sin /gateway/<slug>: queda "/analizar?x=1"
    const upstream = await fetch(`${service.targetUrl}${req.url}`, {
      method: req.method,
      headers: { 'content-type': req.get('content-type') ?? 'application/octet-stream' },
      body: Buffer.isBuffer(req.body) && req.body.length > 0 ? new Uint8Array(req.body) : undefined,
      redirect: 'manual',
      signal: AbortSignal.timeout(10_000), // no esperar para siempre
    });

    if (upstream.status >= 500) {
      throw new Error(`El servicio respondió ${upstream.status}`);
    }

    const body = Buffer.from(await upstream.arrayBuffer());

    await confirmCharge(usageId); // antes de responder: si falla, se reintegra

    if (creditsBalance <= LOW_CREDITS) {
      // Sin await: el cliente no espera por el aviso, y si falla recibe igual su respuesta
      notifyLowCredits(apiKey.userId).catch((error) => console.error('Aviso de pocos créditos:', error));
    }

    // Aviso estándar para el programa que nos llama: este servicio tiene fecha de cierre
    if (service.keysRevokeAt) res.set('Sunset', service.keysRevokeAt.toUTCString());

    res
      .status(upstream.status)
      .set('X-Credits-Remaining', String(creditsBalance))
      .set('Content-Type', upstream.headers.get('content-type') ?? 'application/octet-stream')
      .send(body);
  } catch (error) {
    // El servicio falló: el cliente no paga por eso
    await refundCredits(usageId);
    console.error(`Gateway -> ${service.slug}:`, error);
    res.status(502).json({ error: 'El servicio no respondió. No se cobraron créditos.' });
  }
};