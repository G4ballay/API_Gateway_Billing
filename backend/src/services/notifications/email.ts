import { MAIL_FROM, mailer } from '../../config/email.js';
import { INotification } from '../../models/Notification.js';

const PANEL_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// El nombre de una clave lo escribe la persona: sin esto, podría meter HTML en el mail
const escapeHtml = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const sendNotificationEmail = async (to: string, { _id, title, body }: INotification): Promise<void> => {
  await mailer.sendMail({
    from: MAIL_FROM,
    to,
    subject: title,
    text: `${body}\n\nIr al panel: ${PANEL_URL}`, // para lectores que no muestran HTML
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: auto; color: #0f172a">
        <h1 style="font-size: 20px">${escapeHtml(title)}</h1>
        <p style="line-height: 1.5">${escapeHtml(body)}</p>
        <a href="${PANEL_URL}" style="color: #dc2626">Ir al panel</a>
      </div>`,
    headers: { 'Resend-Idempotency-Key': `notification/${_id}` }, // si se repite el envío, Resend manda uno solo
  });
};