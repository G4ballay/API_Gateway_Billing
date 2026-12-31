// Un error que se le puede mostrar a quien hizo el pedido
export class AppError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message);
  }
}