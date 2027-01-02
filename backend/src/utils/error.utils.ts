// Lo que conviene escribir en la consola cuando algo falla
export const errorText = (error: unknown): unknown => (error instanceof Error ? error.message : error);
