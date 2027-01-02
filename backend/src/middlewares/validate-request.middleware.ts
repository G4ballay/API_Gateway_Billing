import { Request, Response, NextFunction } from 'express';
import { ValidationChain } from 'express-validator';
import { InvalidOperationError } from '../errors/domain.errors.js';

// Corre las validaciones en orden. En la primera que falla corta: el pedido no llega al controller
export const validate = (chains: ValidationChain[]) => {
  return async (req: Request<any>, _res: Response, next: NextFunction): Promise<void> => {
    for (const chain of chains) {
      const [error] = (await chain.run(req)).array();
      if (error) throw new InvalidOperationError(error.msg);
    }
    next();
  };
};
