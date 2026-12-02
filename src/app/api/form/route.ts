import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { FORMS, validate, type FormKind } from '@/lib/forms';

export const runtime = 'nodejs';

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));

/**
 * Receives the admission and alumni registration forms and emails them to the college team.
 * Server side settings: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, FORM_TO_EMAIL (comma separated),
 * FORM_FROM_EMAIL (optional, defaults to SMTP_USER). Without them the submission is written to the server log.
 */
export async function POST(req: Request) {
  let b: Record<string, unknown> = {};
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false, error: 'invalid' }, { status: 400 }); }

  const kind = String(b.kind) as FormKind;
  if (!(kind in FORMS)) return NextResponse.json({ ok: false, error: 'invalid' }, { status: 400 });
  if (String(b.company ?? '')) return NextResponse.json({ ok: true }); // honeypot

  const v = validate(kind, b);
  if (!v.ok) return NextResponse.json({ ok: false, error: 'invalid', field: v.field }, { status: 400 });

  const subjectName = v.values.find(([l]) => l === 'Full name')?.[1] ?? '';
  const subject = `${FORMS[kind].subject}: ${subjectName}`;
  const text = v.values.map(([l, x]) => `${l}: ${x}`).join('\n') + `\n\nSent from ${String(b.page ?? '').slice(0, 200)} at ${new Date().toISOString()}`;
  const html = `<table cellpadding="6" style="border-collapse:collapse;font:14px Arial,sans-serif">${v.values.map(([l, x]) => `<tr><td style="border:1px solid #ddd;font-weight:bold">${esc(l)}</td><td style="border:1px solid #ddd">${esc(x).replace(/\n/g, '<br>')}</td></tr>`).join('')}</table>`;

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, FORM_TO_EMAIL, FORM_FROM_EMAIL } = process.env;
  try {
    if (SMTP_HOST && SMTP_USER && SMTP_PASS && FORM_TO_EMAIL) {
      const port = Number(SMTP_PORT) || 465;
      const mail = nodemailer.createTransport({ host: SMTP_HOST, port, secure: port === 465, auth: { user: SMTP_USER, pass: SMTP_PASS } });
      const replyTo = v.values.find(([l]) => l === 'Email')?.[1];
      await mail.sendMail({
        from: `KCSW website <${FORM_FROM_EMAIL || SMTP_USER}>`,
        to: FORM_TO_EMAIL.split(',').map((s) => s.trim()).filter(Boolean),
        replyTo: replyTo && replyTo !== '-' ? replyTo : undefined,
        subject, text, html,
      });
    } else {
      console.log('FORM', kind, JSON.stringify(v.values));
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('FORM_FAILED', kind, JSON.stringify(v.values), e instanceof Error ? e.message : e);
    return NextResponse.json({ ok: false }, { status: 502 });
  }
}
