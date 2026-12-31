import { Request, Response } from 'express';
import { forwardRequest } from '../services/gateway.service.js';

export const proxyRequest = async (req: Request<{ slug: string }>, res: Response): Promise<void> => {
  const { apiKey, service, creditsBalance, usageId } = res.locals;

  const response = await forwardRequest(
    service,
    { userId: apiKey.userId, usageId, balance: creditsBalance },
    { method: req.method, path: req.url, contentType: req.get('content-type'), body: req.body }
  );

  // Aviso estándar para el programa que nos llama: este servicio tiene fecha de cierre
  if (service.keysRevokeAt) res.set('Sunset', service.keysRevokeAt.toUTCString());

  res
    .status(response.status)
    .set('X-Credits-Remaining', String(creditsBalance))
    .set('Content-Type', response.contentType)
    .send(response.body);
};