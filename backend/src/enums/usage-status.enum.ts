export const UsageStatus = {
  PENDING: 'pending', // cobrado, pero todavía no se sabe cómo terminó
  CHARGED: 'charged',
  REFUNDED: 'refunded',
} as const;
export type UsageStatus = (typeof UsageStatus)[keyof typeof UsageStatus];
