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

export interface ProfileData {
  username: string;
  firstName: string;
  lastName: string;
  dni: string;
}

// Partial: las cuentas viejas todavía no tienen estos tres datos
export interface UserProfile extends Partial<ProfileData> {
  _id: string;
  email: string;
  creditsBalance: number;
  updatedAt: string;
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

export interface CreditUsage {
  _id: string;
  serviceSlug: string;
  apiKeyId: string;
  credits: number;
  status: 'pending' | 'charged' | 'refunded';
  createdAt: string;
}

export interface UsagePage {
  items: CreditUsage[];
  page: number;
  totalPages: number;
  total: number;
}