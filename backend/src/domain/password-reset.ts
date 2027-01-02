export interface PasswordReset {
  userId: string;
  email: string; // a dónde se mandó
  tokenHash: string; // el token completo solo viaja en el mail
  requestedAt: Date;
  expiresAt: Date;
}
