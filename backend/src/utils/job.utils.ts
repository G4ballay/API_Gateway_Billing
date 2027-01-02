import { logger } from '../config/logger.js';
import { errorText } from './error.utils.js';

// Corre al arrancar y después cada everyMs
export const startJob = (name: string, everyMs: number, job: () => Promise<void>): void => {
  const run = async (): Promise<void> => {
    try {
      await job();
    } catch (error) {
      logger.error({ err: error, job: name }, 'Falló un job')
    }
    setTimeout(run, everyMs); // recién al terminar, para que dos vueltas no se pisen
  };

  void run();
};
