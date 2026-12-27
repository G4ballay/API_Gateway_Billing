export interface ApiKey {
  _id: string;
  name: string;
  serviceSlug: string;
  keyPrefix: string;
  status: 'active' | 'revoked';
  rateLimitPerMin: number;
  createdAt: string;
}

export interface UserProfile {
  _id: string;
  email: string;
  creditsBalance: number;
}

export interface CreateKeyResponse {
  message: string;
  apiKey: string; // Token completo en texto plano (solo disponible en creación)
  keyInfo: ApiKey;
}

export interface Service {
  _id: string;
  slug: string;
  name: string;
  description: string;
  costPerCall: number;
}

export interface CreditPack {
  id: string;
  name: string;
  credits: number;
  amount: number; // en centavos
}

export interface CreatePaymentResponse {
  paymentId: string;
  checkoutUrl: string;
}

export interface Payment {
  _id: string;
  status: 'pending' | 'approved' | 'rejected' | 'expired';
  credits: number;
  cardRejected: boolean;
}