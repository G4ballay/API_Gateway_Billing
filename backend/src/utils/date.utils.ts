import { TIME_ZONE } from '../config/notifications.js';

export const minutesFromNow = (minutes: number): Date => new Date(Date.now() + minutes * 60_000);

// "7 de enero de 2027, 15:30"
export const formatDate = (date: Date): string =>
  date.toLocaleString('es-AR', { timeZone: TIME_ZONE, dateStyle: 'long', timeStyle: 'short', hourCycle: 'h23' });
