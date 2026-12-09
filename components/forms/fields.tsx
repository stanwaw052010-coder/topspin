'use client';
import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';

/** +380 XX XXX XX XX as you type */
export function formatPhone(raw: string) {
  let digits = raw.replace(/\D/g, '');
  if (digits.startsWith('0')) digits = '38' + digits;
  if (digits && !digits.startsWith('380')) digits = ('380' + digits).slice(0, 12);
  digits = digits.slice(0, 12);
  if (!digits) return '';
  const p = digits.slice(3);
  let out = '+380';
  if (p.length) out += ' ' + p.slice(0, 2);
  if (p.length > 2) out += ' ' + p.slice(2, 5);
  if (p.length > 5) out += ' ' + p.slice(5, 7);
  if (p.length > 7) out += ' ' + p.slice(7, 9);
  return out;
}
export const phoneValid = (v: string) => /^\+380\d{9}$/.test(v.replace(/[^\d+]/g, ''));
export const emailValid = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

type FieldProps = { label: ReactNode; error?: string | false; hint?: ReactNode; optional?: string };

export const Field = forwardRef<HTMLInputElement, FieldProps & InputHTMLAttributes<HTMLInputElement>>(function Field({ label, error, hint, optional, id, className = '', ...rest }, ref) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <div className={className}>
      <label htmlFor={fid} className="label">
        {label} {optional && <span className="font-normal opacity-70">({optional})</span>}
      </label>
      <input ref={ref} id={fid} className="field" aria-invalid={!!error} aria-describedby={error ? `${fid}-e` : hint ? `${fid}-h` : undefined} {...rest} />
      {error ? <p id={`${fid}-e`} className="error-text" role="alert">{error}</p> : hint ? <p id={`${fid}-h`} className="mt-1.5 text-[0.88rem] text-ink-soft">{hint}</p> : null}
    </div>
  );
});

export function PhoneField({ value, onChange, ...rest }: FieldProps & Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> & { value: string; onChange: (v: string) => void }) {
  return <Field type="tel" inputMode="tel" autoComplete="tel" placeholder="+380 67 123 45 67" value={value} onChange={(e) => onChange(formatPhone(e.target.value))} onFocus={(e) => !e.target.value && onChange('+380 ')} {...rest} />;
}

export function TextArea({ label, error, optional, id, className = '', ...rest }: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <div className={className}>
      <label htmlFor={fid} className="label">{label} {optional && <span className="font-normal opacity-70">({optional})</span>}</label>
      <textarea id={fid} className="field" aria-invalid={!!error} {...rest} />
      {error && <p className="error-text" role="alert">{error}</p>}
    </div>
  );
}

export async function postJSON<T = { ok: boolean; error?: string; fields?: Record<string, string> }>(url: string, body: unknown): Promise<T & { status: number }> {
  try {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    return { ...(j as T), status: r.status };
  } catch {
    return { ok: false, error: 'network', status: 0 } as unknown as T & { status: number };
  }
}
