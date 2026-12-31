import { Request, Response } from 'express';
import { isValidObjectId } from 'mongoose';
import * as catalog from '../services/catalog.service.js';
import * as payments from '../services/payments/payments.service.js';

export const listPacks = async (_req: Request, res: Response): Promise<void> => {
  res.json(await catalog.listPacks());
};

export const createPayment = async (req: Request, res: Response): Promise<void> => {
  res.status(201).json(await payments.createPayment(res.locals.userId, req.body?.packId));
};

export const getPayment = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
  res.json(await payments.getPayment(res.locals.userId, req.params.id));
};

// Mercado Pago devuelve acá a la persona, y nosotros la mandamos al panel
export const returnToPanel = (req: Request<{ id: string }>, res: Response): void => {
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
  const { id } = req.params;

  res.redirect(303, isValidObjectId(id) ? `${frontendUrl}/?payment=${id}` : frontendUrl);
};