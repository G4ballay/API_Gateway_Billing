import 'dotenv/config';
import nodemailer from 'nodemailer';

const port = Number(process.env.SMTP_PORT) || 1025;
const user = process.env.SMTP_USER;

export const MAIL_FROM = process.env.MAIL_FROM || 'API Gateway <avisos@localhost>';
export const EMAIL_MAX_ATTEMPTS = Number(process.env.EMAIL_MAX_ATTEMPTS) || 5;

// Sin nada en el .env apunta a Mailpit, que no pide usuario ni cifrado
export const mailer = nodemailer.createTransport({
  host: process.env.SMTP_HOST || '127.0.0.1',
  port,
  secure: port === 465, // en 465 la conexión nace cifrada
  requireTLS: Boolean(user) && port !== 465, // en 587 se cifra después: exigirlo antes de mandar la clave
  auth: user ? { user, pass: process.env.SMTP_PASS } : undefined,
  connectionTimeout: 10_000,
  socketTimeout: 20_000,
});