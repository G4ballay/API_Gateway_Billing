import { KEY_REVOCATION_EVERY_MS } from '../config/jobs.js';
import { revokeExpiredKeys } from '../services/api-key.service.js';
import { startJob } from '../utils/job.utils.js';

export const startKeyRevocation = (): void =>
  startJob('Revocación de claves', KEY_REVOCATION_EVERY_MS, revokeExpiredKeys);