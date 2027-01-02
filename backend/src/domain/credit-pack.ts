export interface CreditPack {
  _id: string;
  name: string;
  credits: number;
  amount: number; // en centavos
  enabled: boolean;
}

export type PackInput = Pick<CreditPack, 'name' | 'credits' | 'amount'>;
export type PublicPack = Pick<CreditPack, '_id' | 'name' | 'credits' | 'amount'>;
