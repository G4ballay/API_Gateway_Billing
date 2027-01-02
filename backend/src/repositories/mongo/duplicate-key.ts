// Si MongoDB rechazó una escritura por un índice único, devuelve el campo repetido
export const duplicatedField = (error: any): string | null =>
  error?.code === 11000 ? (Object.keys(error.keyPattern ?? {})[0] ?? '') : null;
