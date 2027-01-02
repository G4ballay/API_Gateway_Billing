import { PaymentStatus } from '../enums/payment-status.enum.js';
import { Data } from './data.js';

export class Payment {
  readonly _id!: string;
  readonly userId!: string;
  readonly packId!: string;
  readonly credits!: number; // copiados del pack al momento de comprar
  readonly amount!: number; // en centavos
  readonly status!: PaymentStatus;
  readonly orderId?: string; // el id de la order en Mercado Pago
  readonly createdAt!: Date;

  constructor(data: Data<Payment>) {
    Object.assign(this, data);
  }

  // La order tiene que ser la de este pago y por el monto que pedimos
  matches(order: { external_reference?: string; total_amount?: string }): boolean {
    return (
      order.external_reference === this._id &&
      Math.round(Number(order.total_amount) * 100) === this.amount
    );
  }
}
