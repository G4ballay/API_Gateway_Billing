import { PublicService, Service, ServiceInput } from '../../domain/service.js';
import { Transaction } from './transaction.interface.js';

// Cómo estaba y cómo quedó
export interface Updated<T> {
  before: T;
  after: T;
}

export interface IServiceRepository {
  findAll(): Promise<Service[]>;
  findEnabled(): Promise<PublicService[]>;
  findBySlug(slug: string): Promise<Service | null>;
  findClosing(): Promise<Service[]>; // deshabilitados, con el plazo corriendo
  findExpired(): Promise<Service[]>; // deshabilitados, con el plazo vencido

  // Lanza ConflictError si el slug ya existe
  create(service: ServiceInput & { slug: string }, tx: Transaction): Promise<Service>;
  // Con onlyIf.enabled, actualiza solo si está en ese estado
  update(
    id: string,
    values: Partial<Service>,
    tx: Transaction,
    onlyIf?: { enabled: boolean }
  ): Promise<Updated<Service> | null>;
}
