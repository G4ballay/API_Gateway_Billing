import { Request, Response } from 'express';
import { isValidObjectId } from 'mongoose';
import { graceDeadline } from '../config/Services.js';
import { revokeExpiredKeys } from '../jobs/revokeKeys.js';
import { AdminActionModel } from '../models/AdminAction.js';
import { CreditPackModel } from '../models/CreditPack.js';
import { ServiceModel } from '../models/Service.js';
import { createWithLog, updateWithLog } from '../utils/AdminActions.js';
import { parsePack, parseService, parseSlug } from '../utils/AdminInput.js';
import { paginate } from '../utils/paginate.js';
import { notifyServiceDisabled } from '../utils/notice.js';

// Corta acá los ids mal formados, para no repetir el control en cada función
export const checkId = (_req: Request, res: Response, next: () => void, id: string): void => {
  if (!isValidObjectId(id)) {
    res.status(404).json({ error: 'No encontrado' });
    return;
  }
  next();
};

// ---------- Servicios ----------

export const listAllServices = async (_req: Request, res: Response): Promise<void> => {
  res.json(await ServiceModel.find().sort({ name: 1 })); // todos, también los deshabilitados
};

export const createService = async (req: Request, res: Response): Promise<void> => {
  const slug = parseSlug(req.body?.slug);
  const parsed = parseService(req.body);

  if (!slug) {
    res.status(400).json({ error: 'El slug lleva de 2 a 30 letras sin acento, números o guiones' });
    return;
  }
  if (!parsed.ok) {
    res.status(400).json({ error: parsed.error });
    return;
  }

  try {
    const service = await createWithLog(
      ServiceModel,
      { slug, ...parsed.values },
      { admin: res.locals.admin, action: 'create', entity: 'service' }
    );
    res.status(201).json(service);
  } catch (error: any) {
    if (error?.code !== 11000) throw error;
    res.status(409).json({ error: 'Ya existe un servicio con ese slug' });
  }
};

export const updateService = async (req: Request, res: Response): Promise<void> => {
  const parsed = parseService(req.body); // el slug no se lee: las claves apuntan a él

  if (!parsed.ok) {
    res.status(400).json({ error: parsed.error });
    return;
  }

  const service = await updateWithLog(ServiceModel, { _id: req.params.id }, parsed.values, {
    admin: res.locals.admin,
    action: 'update',
    entity: 'service',
  });

  if (!service) {
    res.status(404).json({ error: 'Servicio no encontrado' });
    return;
  }
  res.json(service);
};

export const disableService = async (req: Request, res: Response): Promise<void> => {
  const service = await updateWithLog(
    ServiceModel,
    { _id: req.params.id, enabled: true }, // si ya estaba deshabilitado, el plazo no se reinicia
    { enabled: false, keysRevokeAt: graceDeadline() },
    { admin: res.locals.admin, action: 'disable', entity: 'service' },
    notifyServiceDisabled
  );

  if (!service) {
    res.status(409).json({ error: 'El servicio no existe o ya está deshabilitado' });
    return;
  }
  res.json(service);
};

export const enableService = async (req: Request, res: Response): Promise<void> => {
  await revokeExpiredKeys(); // que las vencidas no revivan si el job todavía no pasó

  const service = await updateWithLog(
    ServiceModel,
    { _id: req.params.id, enabled: false },
    { enabled: true, keysRevokeAt: null },
    { admin: res.locals.admin, action: 'enable', entity: 'service' }
  );

  if (!service) {
    res.status(409).json({ error: 'El servicio no existe o ya está habilitado' });
    return;
  }
  res.json(service);
};

// ---------- Packs ----------

export const listAllPacks = async (_req: Request, res: Response): Promise<void> => {
  res.json(await CreditPackModel.find().sort({ amount: 1 }));
};

export const createPack = async (req: Request, res: Response): Promise<void> => {
  const parsed = parsePack(req.body);

  if (!parsed.ok) {
    res.status(400).json({ error: parsed.error });
    return;
  }

  const pack = await createWithLog(CreditPackModel, parsed.values, {
    admin: res.locals.admin,
    action: 'create',
    entity: 'pack',
  });
  res.status(201).json(pack);
};

export const updatePack = async (req: Request, res: Response): Promise<void> => {
  const parsed = parsePack(req.body);

  if (!parsed.ok) {
    res.status(400).json({ error: parsed.error });
    return;
  }

  const pack = await updateWithLog(CreditPackModel, { _id: req.params.id }, parsed.values, {
    admin: res.locals.admin,
    action: 'update',
    entity: 'pack',
  });

  if (!pack) {
    res.status(404).json({ error: 'Pack no encontrado' });
    return;
  }
  res.json(pack);
};

// Fabrica los dos controladores: solo cambia el valor de enabled
const setPackEnabled = (enabled: boolean) => async (req: Request, res: Response): Promise<void> => {
  const pack = await updateWithLog(
    CreditPackModel,
    { _id: req.params.id, enabled: !enabled },
    { enabled },
    { admin: res.locals.admin, action: enabled ? 'enable' : 'disable', entity: 'pack' }
  );

  if (!pack) {
    res.status(409).json({ error: `El pack no existe o ya está ${enabled ? 'habilitado' : 'deshabilitado'}` });
    return;
  }
  res.json(pack);
};

export const enablePack = setPackEnabled(true);
export const disablePack = setPackEnabled(false);

// ---------- Historial ----------

export const listActions = async (req: Request, res: Response): Promise<void> => {
  res.json(await paginate(AdminActionModel, {}, { page: req.query.page }));
};