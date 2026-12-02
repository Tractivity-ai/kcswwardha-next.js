'use client';

import { useId, useState, type FormEvent } from 'react';
import { FORMS, validate, type FormKind } from '@/lib/forms';

export function SiteForm({ kind }: { kind: FormKind }) {
  const uid = useId();
  const def = FORMS[kind];
  const [vals, setVals] = useState<Record<string, string>>({});
  const [bad, setBad] = useState('');
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [done, setDone] = useState(false);

  const set = (k: string, v: string) => setVals((p) => ({ ...p, [k]: v }));

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const r = validate(kind, vals);
    if (!r.ok) { setBad(r.field); document.getElementById(`${uid}-${r.field}`)?.focus(); return; }
    setBad(''); setBusy(true); setFailed(false);
    try {
      const res = await fetch('/api/form', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...vals, kind, page: window.location.href }),
      });
      if (!res.ok) throw new Error('bad');
      setDone(true);
    } catch { setFailed(true); } finally { setBusy(false); }
  }

  if (done) {
    return (
      <div className="sf sf--done" role="status" tabIndex={-1} ref={(el) => el?.focus({ preventScroll: true })}>
        <p>{def.done}</p>
      </div>
    );
  }

  const badField = def.fields.find((f) => f.name === bad);

  return (
    <form className="sf" id={`${kind}-form`} onSubmit={onSubmit} noValidate>
      <h2 className="pg__h">{def.title}</h2>
      <div className="sf__g">
        {def.fields.map((f) => {
          const id = `${uid}-${f.name}`;
          const common = {
            id, name: f.name, value: vals[f.name] ?? '', required: f.required,
            'aria-invalid': bad === f.name, className: bad === f.name ? 'bad' : undefined,
            onChange: (e: React.ChangeEvent<HTMLInputElement & HTMLSelectElement & HTMLTextAreaElement>) => set(f.name, e.target.value),
          };
          return (
            <div className={`sf__f${f.half ? ' sf__f--h' : ''}`} key={f.name}>
              <label htmlFor={id}>{f.label}{f.required ? '' : ' (optional)'}</label>
              {f.type === 'select' ? (
                <select {...common}><option value="">Select</option>{f.options?.map((o) => <option key={o} value={o}>{o}</option>)}</select>
              ) : f.type === 'textarea' ? (
                <textarea {...common} rows={3} maxLength={f.max} />
              ) : (
                <input {...common} type={f.type === 'number' ? 'text' : f.type} inputMode={f.type === 'tel' || f.type === 'number' ? 'numeric' : undefined} maxLength={f.type === 'number' ? 4 : f.max} autoComplete={f.type === 'tel' ? 'tel' : f.type === 'email' ? 'email' : f.name === 'name' ? 'name' : 'off'} />
              )}
              {f.hint && <span className="sf__hint">{f.hint}</span>}
            </div>
          );
        })}
      </div>
      <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" value={vals.company ?? ''} onChange={(e) => set('company', e.target.value)} style={{ position: 'absolute', left: -9999, opacity: 0, height: 0, width: 0 }} />
      {badField && <p className="err" role="alert">Please check: {badField.label}.</p>}
      {failed && <p className="err" role="alert">We could not send this just now. Please try again in a few minutes, or call the college office.</p>}
      <button type="submit" className="sf__btn" disabled={busy}>{busy ? 'Sending' : 'Submit'}</button>
      <p className="sf__fine">By submitting, you agree to be contacted by the college. Read our <a href="/privacy-policy">privacy policy</a>.</p>
    </form>
  );
}
