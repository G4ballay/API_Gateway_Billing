// Un error que se le puede mostrar a quien hizo el pedido
export class DomainError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message);
    this.name = new.target.name; // "NotFoundError", y no "Error", en la consola
  }
}

export class InvalidOperationError extends DomainError {
  constructor(message: string) {
    super(400, message);
  }
}

export class UnauthorizedError extends DomainError {
  constructor(message: string) {
    super(401, message);
  }
}

export class ForbiddenError extends DomainError {
  constructor(message: string) {
    super(403, message);
  }
}

export class NotFoundError extends DomainError {
  constructor(message: string) {
    super(404, message);
  }
}

// El pedido está bien escrito, pero choca con cómo están los datos ahora
export class ConflictError extends DomainError {
  constructor(message: string) {
    super(409, message);
  }
}

// Falló un sistema del que dependemos: un servicio o Mercado Pago
export class UpstreamError extends DomainError {
  constructor(message: string) {
    super(502, message);
  }
}