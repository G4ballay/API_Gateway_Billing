import { Request, Response } from 'express';

// Va después de todas las rutas: si el pedido llegó hasta acá, ninguna lo atendió
export const resourceNotFound = (_req: Request, res: Response): void => {
  res.status(404).json({ error: 'Recurso no encontrado' });
};
