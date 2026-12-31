import { KEY_REVOCATION_EVERY_MS } from '../config/jobs.js';
import { revokeExpiredKeys } from '../services/apiKeys.service.js';
import { startJob } from '../utils/startJob.js';

export const startKeyRevocation = (): void =>
  startJob('Revocación de claves', KEY_REVOCATION_EVERY_MS, revokeExpiredKeys);