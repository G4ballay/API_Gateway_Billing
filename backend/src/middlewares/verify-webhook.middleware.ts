import { Request, Response, NextFunction } from 'express';
import { WebhookSignatureValidator } from 'mercadopago';
import { WEBHOOK_SECRET } from '../config/payment.js';
import { logger } from '../config/logger.js';

const isSignedBy = (req: Request, dataId: string): boolean => {
  try {
    WebhookSignatureValidator.validate({
      xSignature: req.get('x-signature'),
      xRequestId: req.get('x-request-id'),
      dataId,
      secret: WEBHOOK_SECRET,
    });
    return true;
  } catch {
    return false;
  }
};

export const verifyWebhook = (req: Request, res: Response, next: NextFunction): void => {
  const orderId = String(req.query['data.id'] ?? '');

  // La documentación pide firmar el id en minúsculas, pero hay avisos firmados tal como llegan
  if (!orderId || !(isSignedBy(req, orderId) || isSignedBy(req, orderId.toLowerCase()))) {
    logger.warn('Aviso rechazado: la firma no coincide')
    res.status(401).json({ error: 'Firma inválida' });
    return;
  }

  res.locals.orderId = orderId;
  next();
};
