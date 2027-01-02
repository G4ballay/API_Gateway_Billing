import { MAIL_FROM, mailer } from '../config/email.js';
import { RESET_TTL_MINUTES } from '../config/passwords.js';
import { Notification } from '../domain/notification.js';

const PANEL_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

interface Mail {
  to: string;
  title: string;
  body: string;
  linkText: string;
  url: string;
  headers?: Record<string, string>;
}

// El nombre de una clave lo escribe la persona: sin esto, podría meter HTML en el mail
const escapeHtml = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export class EmailService {
  sendNotification(to: string, { _id, title, body }: Notification): Promise<void> {
    return this.send({
      to,
      title,
      body,
      linkText: 'Ir al panel',
      url: PANEL_URL,
      headers: { 'Resend-Idempotency-Key': `notification/${_id}` }, // si se repite el envío, Resend manda uno solo
    });
  }

  sendPasswordReset(to: string, token: string): Promise<void> {
    return this.send({
      to,
      title: 'Elegí una contraseña nueva',
      body: `Alguien pidió cambiar la contraseña de tu cuenta. El link sirve una sola vez y vence en ${RESET_TTL_MINUTES} minutos. Si no fuiste vos, ignorá este mail: tu contraseña sigue siendo la misma.`,
      linkText: 'Elegir contraseña nueva',
      url: `${PANEL_URL}/#reset=${token}`, // después del #: el navegador no se lo manda a ningún servidor
    });
  }

  private async send({ to, title, body, linkText, url, headers }: Mail): Promise<void> {
    await mailer.sendMail({
      from: MAIL_FROM,
      to,
      subject: title,
      text: `${body}\n\n${linkText}: ${url}`, // para lectores que no muestran HTML
      html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: auto; color: #0f172a">
        <h1 style="font-size: 20px">${escapeHtml(title)}</h1>
        <p style="line-height: 1.5">${escapeHtml(body)}</p>
        <a href="${url}" style="color: #dc2626">${linkText}</a>
      </div>`,
      headers,
    });
  }
}
