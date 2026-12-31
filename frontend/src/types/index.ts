export interface ApiKey {
  _id: string;
  name: string;
  serviceSlug: string;
  keyPrefix: string;
  status: 'active' | 'revoked';
  rateLimitPerMin: number;
  createdAt: string;
  revokesAt?: string | null; // solo si su servicio está deshabilitado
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
  role: 'user' | 'admin';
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
  _id: string;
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

// Lo mínimo que necesita AdminSection para mostrar algo
export interface AdminItem {
  _id: string;
  name: string;
  enabled: boolean;
}

export interface AdminService extends Service {
  targetUrl: string;
  enabled: boolean;
  keysRevokeAt: string | null;
}

export interface AdminPack extends CreditPack {
  enabled: boolean;
}

export interface AdminAction {
  _id: string;
  adminEmail: string;
  action: 'create' | 'update' | 'disable' | 'enable' | 'reset_password';
  entity: 'service' | 'pack' | 'user';
  entityName: string;
  changes: { field: string; from?: unknown; to: unknown }[];
  createdAt: string;
}

export interface AdminActionPage {
  items: AdminAction[];
  page: number;
  totalPages: number;
  total: number;
}

export interface AppNotification {
  _id: string;
  type: 'welcome' | 'low_credits' | 'rate_limit' | 'service_disabled' | 'keys_revoked' | 'password_changed';
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
}

export interface NotificationPage {
  items: AppNotification[];
  page: number;
  totalPages: number;
  total: number;
  unread: number;
}