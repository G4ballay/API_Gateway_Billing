import { Data } from '../../domain/data.js';
import { Payment } from '../../domain/payment.js';
import { PaymentStatus } from '../../enums/payment-status.enum.js';
import { isId } from '../../utils/id.utils.js';
import { IPaymentRepository, NewPayment } from '../interfaces/payment.repository.interface.js';
import { Transaction } from '../interfaces/transaction.interface.js';
import { PaymentModel } from './models/payment.model.js';
import { toPlain } from './to-plain.js';

export class PaymentMongoRepository implements IPaymentRepository {
  private toDomain(doc: InstanceType<typeof PaymentModel>): Payment {
    return new Payment(toPlain<Data<Payment>>(doc));
  }

  async create(payment: NewPayment): Promise<Payment> {
    return this.toDomain(await new PaymentModel(payment).save());
  }

  async setOrder(id: string, orderId: string): Promise<void> {
    await PaymentModel.updateOne({ _id: id }, { $set: { orderId } });
  }

  async findMine(id: string, userId: string): Promise<Payment | null> {
    // Por id Y por dueño, como al revocar una clave
    const doc = isId(id) ? await PaymentModel.findOne({ _id: id, userId }) : null;
    return doc && this.toDomain(doc);
  }

  async findByOrder(orderId: string): Promise<Payment | null> {
    const doc = await PaymentModel.findOne({ orderId });
    return doc && this.toDomain(doc);
  }

  async findPendingBefore(date: Date): Promise<Payment[]> {
    const docs = await PaymentModel.find({ status: PaymentStatus.PENDING, createdAt: { $lt: date } });
    return docs.map(this.toDomain);
  }

  async approve(id: string, tx: Transaction): Promise<Payment | null> {
    const doc = await PaymentModel.findOneAndUpdate(
      { _id: id, status: { $ne: PaymentStatus.APPROVED } },
      { $set: { status: PaymentStatus.APPROVED } },
      { session: tx, returnDocument: 'after' }
    );
    return doc && this.toDomain(doc);
  }

  async close(id: string, status: typeof PaymentStatus.REJECTED | typeof PaymentStatus.EXPIRED): Promise<void> {
    await PaymentModel.updateOne({ _id: id, status: PaymentStatus.PENDING }, { $set: { status } });
  }
}
