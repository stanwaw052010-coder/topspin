'use client';
import { useState } from 'react';
import { useI18n } from '../providers/I18n';
import { Icon } from '../ui/Icon';
import { Field, TextArea, postJSON } from './fields';
import { useUI } from '@/store/ui';
import { track } from '@/lib/client/analytics';

type Kind = 'club' | 'contact' | 'return' | 'coach';
export interface ExtraField { name: string; label: string; required?: boolean; type?: 'text' | 'select'; options?: { value: string; label: string }[]; placeholder?: string }

/**
 * Generic lead form → POST /api/leads. Lands in the admin “Заявки” list and is
 * forwarded to the staff Telegram chat when that integration is configured.
 */
export function LeadForm({ kind, company, city, extra = [], messageLabel, messageRequired, submitLabel, tone = 'light' }: { kind: Kind; company?: string; city?: boolean; extra?: ExtraField[]; messageLabel?: string; messageRequired?: boolean; submitLabel?: string; tone?: 'light' | 'dark' }) {
  const { d } = useI18n();
  const user = useUI((s) => s.user);
  const [v, setV] = useState<Record<string, string>>({});
  const [err, setErr] = useState<Record<string, string>>({});
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const val = (k: string, fb = '') => v[k] ?? fb;
  const set = (k: string) => (e: { target: { value: string } }) => setV((s) => ({ ...s, [k]: e.target.value }));

  if (state === 'sent')
    return (
      <div className={`flex items-start gap-4 rounded-[1rem] p-6 ${tone === 'dark' ? 'bg-white/8' : 'bg-court-50'}`} role="status">
        <span className="pop grid size-11 flex-none place-items-center rounded-full bg-ball text-graphite"><Icon name="check" size={22} strokeWidth={2.2} /></span>
        <p className="pt-2 text-[1.1rem] font-semibold">{d.forms.sent}</p>
      </div>
    );

  return (
    <form
      noValidate
      className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      onSubmit={async (e) => {
        e.preventDefault();
        const name = val('name', user?.name ?? '');
        const contact = val('contact', user?.phone || user?.email || '');
        const er: Record<string, string> = {};
        if (name.trim().length < 2) er.name = d.checkout.errors.name;
        if (contact.trim().length < 5) er.contact = d.forms.contact;
        if (company && val('company').trim().length < 2) er.company = company;
        for (const x of extra) if (x.required && !val(x.name).trim()) er[x.name] = x.label;
        if (messageRequired && val('message').trim().length < 5) er.message = messageLabel ?? d.forms.message;
        setErr(er);
        if (Object.keys(er).length) return;
        setState('sending');
        const extras = extra.map((x) => `${x.label}: ${x.options?.find((o) => o.value === val(x.name))?.label ?? val(x.name)}`).filter((s) => !s.endsWith(': '));
        const message = [...extras, val('message')].filter(Boolean).join('\n');
        const r = await postJSON<{ ok: boolean }>('/api/leads', { kind, name, contact, company: company ? val('company') : undefined, city: city ? val('city') || undefined : undefined, message: message || undefined, website: val('website') });
        if (r.ok) {
          track('generate_lead', { kind });
          setState('sent');
        } else setState('error');
      }}
    >
      <Field label={d.forms.name} value={val('name', user?.name ?? '')} onChange={set('name')} error={err.name} autoComplete="name" />
      <Field label={d.forms.contact} value={val('contact', user?.phone || user?.email || '')} onChange={set('contact')} error={err.contact} autoComplete="tel" />
      {company && <Field label={company} value={val('company')} onChange={set('company')} error={err.company} autoComplete="organization" />}
      {city && <Field label={d.forms.city} value={val('city')} onChange={set('city')} autoComplete="address-level2" />}
      {extra.map((x) =>
        x.type === 'select' ? (
          <div key={x.name}>
            <label htmlFor={`lf-${x.name}`} className="label">{x.label}</label>
            <select id={`lf-${x.name}`} className="field" value={val(x.name)} onChange={set(x.name)} aria-invalid={!!err[x.name]}>
              <option value="">—</option>
              {x.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            {err[x.name] && <p className="error-text">{err[x.name]}</p>}
          </div>
        ) : (
          <Field key={x.name} label={x.label} value={val(x.name)} onChange={set(x.name)} error={err[x.name]} placeholder={x.placeholder} />
        ),
      )}
      <TextArea className="sm:col-span-2" label={messageLabel ?? d.forms.message} value={val('message')} onChange={set('message')} error={err.message} rows={4} maxLength={1800} optional={messageRequired ? undefined : d.common.optional} />
      {/* honeypot */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" value={val('website')} onChange={set('website')} aria-hidden />
      {state === 'error' && <p className="error-text sm:col-span-2" role="alert">{d.common.error}</p>}
      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className={`text-[0.95rem] ${tone === 'dark' ? 'text-milk/80' : 'text-ink-soft'}`}>{d.forms.consent}</p>
        <button type="submit" className={`btn ${tone === 'dark' ? 'btn-primary' : 'btn-dark'} flex-none`} disabled={state === 'sending'}>
          {state === 'sending' && <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />}
          {submitLabel ?? d.forms.send}
        </button>
      </div>
    </form>
  );
}
