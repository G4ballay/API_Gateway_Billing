import {
  EMAIL_EVERY_MS,
  KEY_REVOCATION_EVERY_MS,
  PAYMENT_CLEANUP_EVERY_MS,
  USAGE_CLEANUP_EVERY_MS,
} from '../config/jobs.js';
import { ApiKeyService } from '../services/api-key.service.js';
import { CreditService } from '../services/credit.service.js';
import { NotificationService } from '../services/notification.service.js';
import { PaymentService } from '../services/payment.service.js';
import { startJob } from '../utils/job.utils.js';

// Un job es un controller sin pedido: decide cuándo, y el servicio hace el trabajo
export const startJobs = (): void => {
  const payments = new PaymentService();
  const credits = new CreditService();
  const apiKeys = new ApiKeyService();
  const notifications = new NotificationService();

  startJob('Limpieza de pagos', PAYMENT_CLEANUP_EVERY_MS, () => payments.cleanup());
  startJob('Limpieza de cobros', USAGE_CLEANUP_EVERY_MS, () => credits.refundStuck());
  startJob('Revocación de claves', KEY_REVOCATION_EVERY_MS, () => apiKeys.revokeExpired());
  startJob('Envío de mails', EMAIL_EVERY_MS, () => notifications.sendPendingEmails());
};
