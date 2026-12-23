import { Request, Response } from 'express';
import { refundCredits } from '../utils/credits.js';

export const proxyRequest = async (
  req: Request<{ slug: string }>,
  res: Response
): Promise<void> => {
  const { apiKey, service, creditsBalance } = res.locals;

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

    res
      .status(upstream.status)
      .set('X-Credits-Remaining', String(creditsBalance))
      .set('Content-Type', upstream.headers.get('content-type') ?? 'application/octet-stream')
      .send(body);
  } catch (error) {
    // El servicio falló: el cliente no paga por eso
    await refundCredits(apiKey.userId, service.costPerCall);
    console.error(`Gateway -> ${service.slug}:`, error);
    res.status(502).json({ error: 'El servicio no respondió. No se cobraron créditos.' });
  }
};