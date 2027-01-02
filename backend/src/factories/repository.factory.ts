import { IAdminActionRepository } from '../repositories/interfaces/admin-action.repository.interface.js';
import { IApiKeyRepository } from '../repositories/interfaces/api-key.repository.interface.js';
import { ICreditPackRepository } from '../repositories/interfaces/credit-pack.repository.interface.js';
import { ICreditUsageRepository } from '../repositories/interfaces/credit-usage.repository.interface.js';
import { INotificationRepository } from '../repositories/interfaces/notification.repository.interface.js';
import { IPasswordResetRepository } from '../repositories/interfaces/password-reset.repository.interface.js';
import { IPaymentRepository } from '../repositories/interfaces/payment.repository.interface.js';
import { IServiceRepository } from '../repositories/interfaces/service.repository.interface.js';
import { RunInTransaction } from '../repositories/interfaces/transaction.interface.js';
import { IUserRepository } from '../repositories/interfaces/user.repository.interface.js';
import { AdminActionMongoRepository } from '../repositories/mongo/admin-action.mongo.repository.js';
import { ApiKeyMongoRepository } from '../repositories/mongo/api-key.mongo.repository.js';
import { CreditPackMongoRepository } from '../repositories/mongo/credit-pack.mongo.repository.js';
import { CreditUsageMongoRepository } from '../repositories/mongo/credit-usage.mongo.repository.js';
import { NotificationMongoRepository } from '../repositories/mongo/notification.mongo.repository.js';
import { PasswordResetMongoRepository } from '../repositories/mongo/password-reset.mongo.repository.js';
import { PaymentMongoRepository } from '../repositories/mongo/payment.mongo.repository.js';
import { ServiceMongoRepository } from '../repositories/mongo/service.mongo.repository.js';
import { runInTransaction } from '../repositories/mongo/transaction.js';
import { UserMongoRepository } from '../repositories/mongo/user.mongo.repository.js';

interface Repositories {
  user: IUserRepository;
  apiKey: IApiKeyRepository;
  service: IServiceRepository;
  creditPack: ICreditPackRepository;
  creditUsage: ICreditUsageRepository;
  payment: IPaymentRepository;
  notification: INotificationRepository;
  passwordReset: IPasswordResetRepository;
  adminAction: IAdminActionRepository;
  runInTransaction: RunInTransaction;
}

// El único lugar que sabe con qué base se trabaja. Una sola instancia de cada uno
export const repositories: Repositories = {
  user: new UserMongoRepository(),
  apiKey: new ApiKeyMongoRepository(),
  service: new ServiceMongoRepository(),
  creditPack: new CreditPackMongoRepository(),
  creditUsage: new CreditUsageMongoRepository(),
  payment: new PaymentMongoRepository(),
  notification: new NotificationMongoRepository(),
  passwordReset: new PasswordResetMongoRepository(),
  adminAction: new AdminActionMongoRepository(),
  runInTransaction,
};
