import { Types } from 'mongoose';
import { CreditUsageModel } from '../models/CreditUsage.js';
import { refundCredits } from '../utils/credits.js';

const EVERY_MS = 60_000;

// Tiene que ser mayor que lo que puede durar un pedido (10 s en el gateway)
const STUCK_AFTER_MS = 60_000;

export const cleanupUsage = async (): Promise<void> => {
  const limit = new Date(Date.now() - STUCK_AFTER_MS);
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
export const startUsageCleanup = (): void => {
  const run = async (): Promise<void> => {
    try {
      await cleanupUsage();
    } catch (error) {
      console.error('Limpieza de cobros:', error instanceof Error ? error.message : error);
    }
    setTimeout(run, EVERY_MS); // recién al terminar, para que dos vueltas no se pisen
  };

  void run();
};