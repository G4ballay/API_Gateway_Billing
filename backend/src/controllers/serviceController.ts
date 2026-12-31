import { Request, Response } from 'express';
import * as catalog from '../services/catalog.service.js';

export const listServices = async (_req: Request, res: Response): Promise<void> => {
  res.json(await catalog.listServices());
};