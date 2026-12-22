import { Request, Response } from 'express';
import { ServiceModel } from '../models/Service.js';

export const listServices = async (_req: Request, res: Response): Promise<void> => {
  const services = await ServiceModel.find({ enabled: true })
    .select('slug name description costPerCall') // targetUrl queda afuera
    .sort({ name: 1 });

  res.json(services);
};