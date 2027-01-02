import { UsageStatus } from '../enums/usage-status.enum.js';

export interface CreditUsage {
  _id: string;
  userId: string; // quién
  apiKeyId: string; // con qué clave
  serviceSlug: string; // dónde
  credits: number; // cuánto, copiado del precio de ese momento
  status: UsageStatus;
  createdAt: Date; // cuándo
}

export type Charge = Pick<CreditUsage, 'userId' | 'apiKeyId' | 'serviceSlug' | 'credits'>;

export interface UsageFilter {
  serviceSlug?: string;
  apiKeyId?: string;
  from?: Date;
  to?: Date;
}
