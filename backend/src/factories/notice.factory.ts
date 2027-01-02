import { KeyOwner } from '../domain/api-key.js';
import { Notice } from '../domain/notification.js';
import { Service } from '../domain/service.js';
import { NotificationType } from '../enums/notification-type.enum.js';
import { formatDate } from '../utils/date.utils.js';

const listNames = (names: string[]): string =>
  names.length === 1 ? `tu clave "${names[0]}"` : `tus ${names.length} claves (${names.join(', ')})`;

// Los textos de todos los avisos. No guarda nada: arma el aviso y lo devuelve
export const NoticeFactory = {
  welcome: (userId: string, credits: number): Notice => ({
    userId,
    type: NotificationType.WELCOME,
    title: 'Te damos la bienvenida',
    body: `Tu cuenta ya tiene ${credits} créditos de prueba. Creá tu primera API Key para empezar a usar los servicios.`,
  }),

  lowCredits: (userId: string, balance: number): Notice => ({
    userId,
    type: NotificationType.LOW_CREDITS,
    title: 'Te quedan pocos créditos',
    body: `Tu saldo es de ${balance} créditos. Si llega a 0, los servicios dejan de responder a tus claves.`,
  }),

  rateLimit: (userId: string, count: number, subject: string, limit: number): Notice => ({
    userId,
    type: NotificationType.RATE_LIMIT,
    title: 'Muchos pedidos rechazados',
    body: `Rechazamos ${count} pedidos de ${subject} por superar el límite de ${limit} por minuto. Si no fuiste vos, revocá la clave.`,
  }),

  serviceDisabled: ({ userId, names }: KeyOwner, service: Service): Notice => ({
    userId,
    type: NotificationType.SERVICE_DISABLED,
    title: `El servicio ${service.name} se va a dar de baja`,
    body: `Hasta el ${formatDate(service.keysRevokeAt!)} vas a poder seguir usando ${listNames(names)}. Después se revocan solas.`,
  }),

  keysRevoked: ({ userId, names }: KeyOwner, service: Service): Notice => ({
    userId,
    type: NotificationType.KEYS_REVOKED,
    title: `Se revocó tu acceso a ${service.name}`,
    body: `El servicio se dio de baja y ${listNames(names)} ya no funciona${names.length === 1 ? '' : 'n'}.`,
  }),

  passwordChanged: (userId: string): Notice => ({
    userId,
    type: NotificationType.PASSWORD_CHANGED,
    title: 'Tu contraseña cambió',
    body: 'Cerramos las sesiones que estaban abiertas. Si no fuiste vos, cambiala de nuevo cuanto antes.',
  }),
};
