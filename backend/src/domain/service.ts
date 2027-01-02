import { Data } from './data.js';

export class Service {
  readonly _id!: string;
  readonly slug!: string;
  readonly name!: string;
  readonly description!: string;
  readonly targetUrl!: string;
  readonly costPerCall!: number;
  readonly enabled!: boolean;
  readonly keysRevokeAt!: Date | null; // solo si está deshabilitado

  constructor(data: Data<Service>) {
    Object.assign(this, data);
  }

  // Habilitado, o deshabilitado pero todavía dentro del plazo
  acceptsCalls(now = new Date()): boolean {
    return this.enabled || (this.keysRevokeAt !== null && this.keysRevokeAt > now);
  }
}

export type ServiceInput = Pick<Service, 'name' | 'description' | 'targetUrl' | 'costPerCall'>;
export type PublicService = Pick<Service, '_id' | 'slug' | 'name' | 'description' | 'costPerCall'>;
