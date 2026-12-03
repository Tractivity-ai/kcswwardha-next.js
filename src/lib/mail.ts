import nodemailer from 'nodemailer';

export type MailKind = 'admission' | 'alumni' | 'enquiry';

/**
 * Where each form goes. Set FORM_TO_ADMISSION, FORM_TO_ALUMNI and FORM_TO_ENQUIRY (comma separated) to send a
 * form to a different mailbox. FORM_TO_EMAIL is the fallback for all three, then the address below.
 */
const DEFAULT_TO = 'sandeep@tractivedigital.com';

export function recipients(kind: MailKind): string[] {
  const env = process.env;
  const v = (kind === 'admission' ? env.FORM_TO_ADMISSION : kind === 'alumni' ? env.FORM_TO_ALUMNI : env.FORM_TO_ENQUIRY) || env.FORM_TO_EMAIL || DEFAULT_TO;
  return v.split(',').map((s) => s.trim()).filter(Boolean);
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));

/** Returns true when an email was sent, false when SMTP is not configured (the form is then only logged). */
export async function sendForm(kind: MailKind, subject: string, rows: [string, string][], replyTo?: string): Promise<boolean> {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_SECURE, FORM_FROM_EMAIL } = process.env;
  if (!SMTP_HOST) { console.log('FORM', kind, JSON.stringify(rows)); return false; }
  const port = Number(SMTP_PORT) || 465;
  const transport = nodemailer.createTransport({
    host: SMTP_HOST, port,
    secure: SMTP_SECURE ? SMTP_SECURE === '1' : port === 465,
    ...(SMTP_USER && SMTP_PASS ? { auth: { user: SMTP_USER, pass: SMTP_PASS } } : {}),
  });
  const text = rows.map(([l, x]) => `${l}: ${x}`).join('\n');
  const html = `<table cellpadding="6" style="border-collapse:collapse;font:14px Arial,sans-serif">${rows.map(([l, x]) => `<tr><td style="border:1px solid #ddd;font-weight:bold">${esc(l)}</td><td style="border:1px solid #ddd">${esc(x).replace(/\n/g, '<br>')}</td></tr>`).join('')}</table>`;
  await transport.sendMail({
    from: `KCSW website <${FORM_FROM_EMAIL || SMTP_USER || 'website@kcswwardha.in'}>`,
    to: recipients(kind), replyTo: replyTo && replyTo !== '-' ? replyTo : undefined,
    subject, text, html,
  });
  return true;
}
