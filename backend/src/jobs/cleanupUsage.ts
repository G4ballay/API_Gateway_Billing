import { Types } from 'mongoose';
import { USAGE_CLEANUP_EVERY_MS, USAGE_STUCK_AFTER_MS } from '../config/jobs.js';
import { CreditUsageModel } from '../repositories/mongo/models/credit-usage.model.js';
import { refundCredits } from '../services/credit.service.js';
import { startJob } from '../utils/job.utils.js';

export const cleanupUsage = async (): Promise<void> => {
  const limit = new Date(Date.now() - USAGE_STUCK_AFTER_MS);
  const stuck = await CreditUsageModel.find({ status: 'pending', createdAt: { $lt: limit } });

  for (const usage of stuck) {
    try {
      if (await refundCredits(usage._id as Types.ObjectId)) {
        console.log(`Cobro ${usage._id} colgado: se reintegraron ${usage.credits} créditos`);
      }
    } catch (error) {
      // Uno que falla no frena al resto: se reintenta en la próxima vuelta
      console.error(`Limpieza del cobro ${usage._id}:`, error instanceof Error ? error.message : error);
    }
  }
};

// Corre al arrancar y después cada minuto
export const startUsageCleanup = (): void => startJob('Limpieza de cobros', USAGE_CLEANUP_EVERY_MS, cleanupUsage);