import { Request, Response } from 'express';
import { isValidObjectId } from 'mongoose';
import { AppError } from '../errors/domain.errors.js';
import * as adminLog from '../services/admin-log.service.js';
import * as catalog from '../services/catalog.service.js';
import { parsePack, parseService, parseSlug } from '../middlewares/validations/admin.validations.middleware.js';

// Corta acá los ids mal formados, para no repetir el control en cada función
export const checkId = (_req: Request, _res: Response, next: () => void, id: string): void => {
  if (!isValidObjectId(id)) throw new AppError(404, 'No encontrado');
  next();
};

// ---------- Servicios ----------

export const listAllServices = async (_req: Request, res: Response): Promise<void> => {
  res.json(await catalog.listAllServices());
};

export const createService = async (req: Request, res: Response): Promise<void> => {
  const slug = parseSlug(req.body?.slug);
  res.status(201).json(await catalog.createService(res.locals.admin, slug, parseService(req.body)));
};

export const updateService = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
  // El slug no se lee: las claves apuntan a él
  res.json(await catalog.updateService(res.locals.admin, req.params.id, parseService(req.body)));
};

export const disableService = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
  res.json(await catalog.disableService(res.locals.admin, req.params.id));
};

export const enableService = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
  res.json(await catalog.enableService(res.locals.admin, req.params.id));
};

// ---------- Packs ----------

export const listAllPacks = async (_req: Request, res: Response): Promise<void> => {
  res.json(await catalog.listAllPacks());
};

export const createPack = async (req: Request, res: Response): Promise<void> => {
  res.status(201).json(await catalog.createPack(res.locals.admin, parsePack(req.body)));
};

export const updatePack = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
  res.json(await catalog.updatePack(res.locals.admin, req.params.id, parsePack(req.body)));
};

export const enablePack = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
  res.json(await catalog.setPackEnabled(res.locals.admin, req.params.id, true));
};

export const disablePack = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
  res.json(await catalog.setPackEnabled(res.locals.admin, req.params.id, false));
};

// ---------- Historial ----------

export const listActions = async (req: Request, res: Response): Promise<void> => {
  res.json(await adminLog.listActions(req.query.page));
};