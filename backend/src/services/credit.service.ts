import { USAGE_STUCK_AFTER_MS } from '../config/jobs.js';
import { logger } from '../config/logger.js';
import { creditsMoved } from '../config/metrics.js';
import { Charge, UsageFilter } from '../domain/credit-usage.js';
import { repositories } from '../factories/repository.factory.js';

export class CreditService {
  constructor(
    private readonly users = repositories.user,
    private readonly usages = repositories.creditUsage,
    private readonly runInTransaction = repositories.runInTransaction
  ) {}

  // Devuelve el saldo nuevo y el id del registro, o null si no alcanzaba
  async charge(charge: Charge): Promise<{ balance: number; usageId: string } | null> {
    const result = await this.runInTransaction(async (tx) => {
      // 1. Descuenta, solo si alcanza
      const balance = await this.users.spendCredits(charge.userId, charge.credits, tx);
      if (balance === null) return null;

      // 2. Lo anota, en la misma transacción
      const usage = await this.usages.create(charge, tx);
      return { balance, usageId: usage._id };
    });

    // Después de la transacción: adentro se contaría de nuevo en cada reintento
    if (result) creditsMoved.add(charge.credits, { service: charge.serviceSlug, type: 'cobrado' });
    return result;
  }

  // Devuelve true si esta llamada reintegró, false si ya estaba resuelto
  async refund(usageId: string): Promise<boolean> {
    const refunded = await this.runInTransaction(async (tx) => {
      // 1. Marca el registro, solo si todavía figura como cobrado
      const usage = await this.usages.markRefunded(usageId, tx);
      if (!usage) return null;

      // 2. Devuelve lo que dice el registro, no el precio actual del servicio
      await this.users.refundCredits(usage.userId, usage.credits, tx);
      return usage;
    });

    if (refunded) creditsMoved.add(refunded.credits, { service: refunded.serviceSlug, type: 'reintegrado' });
    return refunded !== null;
  }

  confirm(usageId: string): Promise<void> {
    return this.usages.markCharged(usageId); // un solo documento: no hace falta transacción
  }

  list(userId: string, filter: UsageFilter, page: number) {
    return this.usages.findPage(userId, filter, page);
  }

  // Cobros que quedaron a mitad de camino, por ejemplo si el servidor se apagó
  async refundStuck(): Promise<void> {
    const stuck = await this.usages.findPendingBefore(new Date(Date.now() - USAGE_STUCK_AFTER_MS));

    for (const usage of stuck) {
      try {
        if (await this.refund(usage._id)) {
          logger.warn({ usageId: usage._id, credits: usage.credits }, 'Cobro colgado: se reintegró')
        }
      } catch (error) {
        // Uno que falla no frena al resto: se reintenta en la próxima vuelta
        logger.error({ err: error, usageId: usage._id }, 'Error al limpiar el cobro');
      }
    }
  }
}
