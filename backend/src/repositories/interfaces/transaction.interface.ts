import type { ClientSession } from 'mongoose';

// Los servicios la reciben y la pasan, sin mirar qué tiene adentro
export type Transaction = ClientSession;

// Todo lo que se escriba adentro de work se guarda junto, o no se guarda nada
export type RunInTransaction = <T>(work: (tx: Transaction) => Promise<T>) => Promise<T>;
