import { Payment } from '../../domain/payment.js';
import { PaymentStatus } from '../../enums/payment-status.enum.js';
import { Transaction } from './transaction.interface.js';

export type NewPayment = Pick<Payment, 'userId' | 'packId' | 'credits' | 'amount'>;

export interface IPaymentRepository {
  create(payment: NewPayment): Promise<Payment>;
  setOrder(id: string, orderId: string): Promise<void>;
  findMine(id: string, userId: string): Promise<Payment | null>;
  findByOrder(orderId: string): Promise<Payment | null>;
  findPendingBefore(date: Date): Promise<Payment[]>;

  // Devuelve null si ya estaba aprobado
  approve(id: string, tx: Transaction): Promise<Payment | null>;
  // Si ya no está pendiente, no hace nada
  close(id: string, status: typeof PaymentStatus.REJECTED | typeof PaymentStatus.EXPIRED): Promise<void>;
}
