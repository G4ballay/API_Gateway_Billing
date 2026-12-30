import { Request, Response } from 'express';
import { ServiceModel } from '../models/Service.js';
import { isValidObjectId } from 'mongoose';
import { ApiKeyModel } from '../models/ApiKey.js';
import { generateApiKey } from '../utils/apiKey.js';

export const createKey = async (req: Request, res: Response): Promise<void> => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';

  if (!name || name.length > 60) {
    res.status(400).json({ error: 'El nombre debe tener entre 1 y 60 caracteres' });
    return;
  }

  const serviceSlug = typeof req.body?.serviceSlug === 'string' ? req.body.serviceSlug : '';
  const service = await ServiceModel.findOne({ slug: serviceSlug, enabled: true });

  if (!service) {
    res.status(400).json({ error: 'Elegí un servicio válido' });
    return;
  }

  const { apiKey, keyPrefix, keyHash } = generateApiKey();

  const key = await ApiKeyModel.create({
    userId: res.locals.userId, // sale del token, nunca del body
    name,
    serviceSlug: service.slug,
    keyPrefix,
    keyHash,
  });

  res.status(201).json({
    message: 'API Key creada',
    apiKey, // única vez que sale completa
    keyInfo: {
      _id: key._id,
      name: key.name,
      serviceSlug: key.serviceSlug,
      keyPrefix: key.keyPrefix,
      status: key.status,
      rateLimitPerMin: key.rateLimitPerMin,
      createdAt: key.createdAt,
    },
  });
  
};

export const listKeys = async (_req: Request, res: Response): Promise<void> => {
  const keys = await ApiKeyModel.find({ userId: res.locals.userId })
    .select('name serviceSlug keyPrefix status rateLimitPerMin createdAt')
    .sort({ createdAt: -1 });

  // Servicios deshabilitados que todavía tienen un plazo corriendo
  const closing = await ServiceModel.find({ enabled: false, keysRevokeAt: { $ne: null } })
    .select('slug keysRevokeAt');
  const deadlines = new Map(closing.map((service) => [service.slug, service.keysRevokeAt]));

  res.json(
    keys.map((key) => ({
      ...key.toObject(),
      revokesAt: key.status === 'active' ? deadlines.get(key.serviceSlug) ?? null : null,
    }))
  );
};

export const revokeKey = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  // Se busca por id Y por dueño en la misma consulta
  const key = isValidObjectId(id)
    ? await ApiKeyModel.findOneAndUpdate(
        { _id: id, userId: res.locals.userId },
        { status: 'revoked' }
      )
    : null;

  if (!key) {
    res.status(404).json({ error: 'API Key no encontrada' });
    return;
  }

  res.json({ message: 'API Key revocada' });
};