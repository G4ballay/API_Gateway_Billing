import { graceDeadline } from '../config/service-grace.js';
import { AppError } from '../errors/domain.errors.js';
import { CreditPackModel } from '../repositories/mongo/models/credit-pack.model.js';
import { ServiceModel } from '../repositories/mongo/models/service.model.js';
import { PackInput, ServiceInput } from '../middlewares/validations/admin.validations.middleware.js';
import { Admin, createWithLog, updateWithLog } from './admin-log.service.js';
import { revokeExpiredKeys } from './api-key.service.js';
import { notifyServiceDisabled } from '../factories/notice.factory.js';

// ---------- Lo que ve cualquier usuario ----------

export const listServices = () =>
  ServiceModel.find({ enabled: true })
    .select('slug name description costPerCall') // targetUrl queda afuera
    .sort({ name: 1 });

export const listPacks = () =>
  CreditPackModel.find({ enabled: true }).select('name credits amount').sort({ amount: 1 });

// ---------- Servicios, para el administrador ----------

export const listAllServices = () => ServiceModel.find().sort({ name: 1 }); // también los deshabilitados

export const createService = async (admin: Admin, slug: string, values: ServiceInput) => {
  try {
    return await createWithLog(ServiceModel, { slug, ...values }, { admin, action: 'create', entity: 'service' });
  } catch (error: any) {
    if (error?.code !== 11000) throw error;
    throw new AppError(409, 'Ya existe un servicio con ese slug');
  }
};

export const updateService = async (admin: Admin, id: string, values: ServiceInput) => {
  const service = await updateWithLog(ServiceModel, { _id: id }, values, {
    admin,
    action: 'update',
    entity: 'service',
  });

  if (!service) throw new AppError(404, 'Servicio no encontrado');
  return service;
};

export const disableService = async (admin: Admin, id: string) => {
  const service = await updateWithLog(
    ServiceModel,
    { _id: id, enabled: true }, // si ya estaba deshabilitado, el plazo no se reinicia
    { enabled: false, keysRevokeAt: graceDeadline() },
    { admin, action: 'disable', entity: 'service' },
    notifyServiceDisabled
  );

  if (!service) throw new AppError(409, 'El servicio no existe o ya está deshabilitado');
  return service;
};

export const enableService = async (admin: Admin, id: string) => {
  await revokeExpiredKeys(); // que las vencidas no revivan si el job todavía no pasó

  const service = await updateWithLog(
    ServiceModel,
    { _id: id, enabled: false },
    { enabled: true, keysRevokeAt: null },
    { admin, action: 'enable', entity: 'service' }
  );

  if (!service) throw new AppError(409, 'El servicio no existe o ya está habilitado');
  return service;
};

// ---------- Packs, para el administrador ----------

export const listAllPacks = () => CreditPackModel.find().sort({ amount: 1 });

export const createPack = (admin: Admin, values: PackInput) =>
  createWithLog(CreditPackModel, values, { admin, action: 'create', entity: 'pack' });

export const updatePack = async (admin: Admin, id: string, values: PackInput) => {
  const pack = await updateWithLog(CreditPackModel, { _id: id }, values, {
    admin,
    action: 'update',
    entity: 'pack',
  });

  if (!pack) throw new AppError(404, 'Pack no encontrado');
  return pack;
};

export const setPackEnabled = async (admin: Admin, id: string, enabled: boolean) => {
  const pack = await updateWithLog(
    CreditPackModel,
    { _id: id, enabled: !enabled },
    { enabled },
    { admin, action: enabled ? 'enable' : 'disable', entity: 'pack' }
  );

  if (!pack) throw new AppError(409, `El pack no existe o ya está ${enabled ? 'habilitado' : 'deshabilitado'}`);
  return pack;
};