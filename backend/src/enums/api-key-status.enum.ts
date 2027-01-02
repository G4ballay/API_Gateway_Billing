export const ApiKeyStatus = { ACTIVE: 'active', REVOKED: 'revoked' } as const;
export type ApiKeyStatus = (typeof ApiKeyStatus)[keyof typeof ApiKeyStatus];
