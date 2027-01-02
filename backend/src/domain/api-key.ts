import { ApiKeyStatus } from '../enums/api-key-status.enum.js';

export interface ApiKey {
  _id: string;
  userId: string;
  name: string;
  serviceSlug: string;
  keyPrefix: string;
  status: ApiKeyStatus;
  rateLimitPerMin: number;
  createdAt: Date;
}

// Las claves activas de una persona en un servicio
export interface KeyOwner {
  userId: string;
  names: string[];
}
