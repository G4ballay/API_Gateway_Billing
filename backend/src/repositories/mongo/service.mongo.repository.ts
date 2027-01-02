import { Data } from '../../domain/data.js';
import { PublicService, Service, ServiceInput } from '../../domain/service.js';
import { ConflictError } from '../../errors/domain.errors.js';
import { isId } from '../../utils/id.utils.js';
import { IServiceRepository, Updated } from '../interfaces/service.repository.interface.js';
import { Transaction } from '../interfaces/transaction.interface.js';
import { duplicatedField } from './duplicate-key.js';
import { ServiceModel } from './models/service.model.js';
import { toPlain } from './to-plain.js';

export class ServiceMongoRepository implements IServiceRepository {
  private toDomain(doc: InstanceType<typeof ServiceModel>): Service {
    return new Service(toPlain<Data<Service>>(doc));
  }

  async findAll(): Promise<Service[]> {
    return (await ServiceModel.find().sort({ name: 1 })).map(this.toDomain);
  }

  async findEnabled(): Promise<PublicService[]> {
    const docs = await ServiceModel.find({ enabled: true })
      .select('slug name description costPerCall') // targetUrl queda afuera
      .sort({ name: 1 });
    return docs.map((doc) => toPlain<PublicService>(doc));
  }

  async findBySlug(slug: string): Promise<Service | null> {
    const doc = await ServiceModel.findOne({ slug });
    return doc && this.toDomain(doc);
  }

  async findClosing(): Promise<Service[]> {
    return (await ServiceModel.find({ enabled: false, keysRevokeAt: { $ne: null } })).map(this.toDomain);
  }

  async findExpired(): Promise<Service[]> {
    return (await ServiceModel.find({ enabled: false, keysRevokeAt: { $lte: new Date() } })).map(this.toDomain);
  }

  async create(service: ServiceInput & { slug: string }, tx: Transaction): Promise<Service> {
    try {
      return this.toDomain(await new ServiceModel(service).save({ session: tx }));
    } catch (error) {
      if (duplicatedField(error) !== null) throw new ConflictError('Ya existe un servicio con ese slug');
      throw error;
    }
  }

  async update(
    id: string,
    values: Partial<Service>,
    tx: Transaction,
    onlyIf: { enabled?: boolean } = {}
  ): Promise<Updated<Service> | null> {
    const doc = isId(id) ? await ServiceModel.findOne({ _id: id, ...onlyIf }).session(tx) : null;
    if (!doc) return null;

    const before = this.toDomain(doc);
    await doc.set(values).save({ session: tx }); // si no cambió nada, no escribe
    return { before, after: this.toDomain(doc) };
  }
}
