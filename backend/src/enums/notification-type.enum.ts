export const NotificationType = {
  WELCOME: 'welcome',
  LOW_CREDITS: 'low_credits',
  RATE_LIMIT: 'rate_limit',
  SERVICE_DISABLED: 'service_disabled',
  KEYS_REVOKED: 'keys_revoked',
  PASSWORD_CHANGED: 'password_changed',
} as const;
export type NotificationType = (typeof NotificationType)[keyof typeof NotificationType];
