import { NextResponse } from 'next/server';
import { sendForm } from '@/lib/mail';
import { FORMS, validate, type FormKind } from '@/lib/forms';

export const runtime = 'nodejs';

/**
 * Receives the admission and alumni registration forms and emails them to the college team.
 * Mail settings are in src/lib/mail.ts. Without SMTP_HOST the submission is written to the server log.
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
  const rows: [string, string][] = [...v.values, ['Sent from', String(b.page ?? '').slice(0, 200)], ['Sent at', new Date().toISOString()]];
  try {
    await sendForm(kind, `${FORMS[kind].subject}: ${subjectName}`, rows, v.values.find(([l]) => l === 'Email')?.[1]);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('FORM_FAILED', kind, JSON.stringify(v.values), e instanceof Error ? e.message : e);
    return NextResponse.json({ ok: false }, { status: 502 });
  }
}
