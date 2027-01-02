export const EmailStatus = { PENDING: 'pending', SENT: 'sent', FAILED: 'failed' } as const;
export type EmailStatus = (typeof EmailStatus)[keyof typeof EmailStatus];
