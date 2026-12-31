import mongoose, { ClientSession, QueryFilter, Types } from 'mongoose';
import { LOW_CREDITS, TIME_ZONE } from '../config/notifications.js';
import { ApiKeyModel, IApiKey } from '../repositories/mongo/models/api-key.model.js';
import { IService } from '../repositories/mongo/models/service.model.js';
import { UserModel } from '../repositories/mongo/models/user.model.js';
import { notify } from '../services/notification.service.js';

const formatDate = (date: Date): string =>
  date.toLocaleString('es-AR', { timeZone: TIME_ZONE, dateStyle: 'long', timeStyle: 'short', hourCycle: 'h23' });

// ---------- Bienvenida ----------

export const notifyWelcome = (userId: Types.ObjectId, credits: number, session: ClientSession): Promise<void> =>
  notify(
    [
      {
        userId,
        type: 'welcome',
        title: 'Te damos la bienvenida',
        body: `Tu cuenta ya tiene ${credits} créditos de prueba. Creá tu primera API Key para empezar a usar los servicios.`,
      },
    ],
    session
  );

// ---------- Pocos créditos ----------

export const notifyLowCredits = async (userId: Types.ObjectId): Promise<void> => {
  await mongoose.connection.transaction(async (session) => {
    // Marca y pregunta a la vez: de varios pedidos simultáneos, uno solo encuentra la marca sin poner
    const user = await UserModel.findOneAndUpdate(
      { _id: userId, creditsBalance: { $lte: LOW_CREDITS }, lowCreditsNotified: { $ne: true } },
      { $set: { lowCreditsNotified: true } },
      { session, returnDocument: 'after', timestamps: false }
    );

    if (!user) return;

    await notify(
      [
        {
          userId,
          type: 'low_credits',
          title: 'Te quedan pocos créditos',
          body: `Tu saldo es de ${user.creditsBalance} créditos. Si llega a 0, los servicios dejan de responder a tus claves.`,
        },
      ],
      session
    );
  });
};

// ---------- Servicio deshabilitado y claves revocadas ----------

// Junta las claves por dueño: un solo aviso por usuario, aunque tenga varias
const keysByOwner = (
  filter: QueryFilter<IApiKey>,
  session: ClientSession
): Promise<{ _id: Types.ObjectId; names: string[] }[]> =>
  ApiKeyModel.aggregate([
    { $match: filter },
    { $group: { _id: '$userId', names: { $push: '$name' } } },
  ]).session(session);

const listNames = (names: string[]): string =>
  names.length === 1 ? `tu clave "${names[0]}"` : `tus ${names.length} claves (${names.join(', ')})`;

export const notifyServiceDisabled = async (service: IService, session: ClientSession): Promise<void> => {
  const { slug, name, keysRevokeAt } = service;
  if (!keysRevokeAt) return;

  const owners = await keysByOwner({ serviceSlug: slug, status: 'active' }, session);
  await notify(
    owners.map(({ _id, names }) => ({
      userId: _id,
      type: 'service_disabled' as const,
      title: `El servicio ${name} se va a dar de baja`,
      body: `Hasta el ${formatDate(keysRevokeAt)} vas a poder seguir usando ${listNames(names)}. Después se revocan solas.`,
    })),
    session
  );
};

// Hay que llamarla antes de revocar: después ya no se sabe cuáles estaban activas
export const notifyKeysRevoked = async (
  service: IService,
  filter: QueryFilter<IApiKey>,
  session: ClientSession
): Promise<void> => {
  const owners = await keysByOwner(filter, session);
  await notify(
    owners.map(({ _id, names }) => ({
      userId: _id,
      type: 'keys_revoked' as const,
      title: `Se revocó tu acceso a ${service.name}`,
      body: `El servicio se dio de baja y ${listNames(names)} ya no funciona${names.length === 1 ? '' : 'n'}.`,
    })),
    session
  );
};

// ---------- Contraseña cambiada ----------

export const notifyPasswordChanged = (userId: Types.ObjectId, session: ClientSession): Promise<void> =>
  notify(
    [
      {
        userId,
        type: 'password_changed',
        title: 'Tu contraseña cambió',
        body: 'Cerramos las sesiones que estaban abiertas. Si no fuiste vos, cambiala de nuevo cuanto antes.',
      },
    ],
    session
  );