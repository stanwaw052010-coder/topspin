'use client';
import { useState } from 'react';
import { useI18n } from '../providers/I18n';
import { Icon } from '../ui/Icon';

export function Newsletter() {
  const { d } = useI18n();
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  return (
    <form
      className="w-full"
      onSubmit={async (e) => {
        e.preventDefault();
        setState('sending');
        const r = await fetch('/api/newsletter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) }).catch(() => null);
        setState(r?.ok ? 'done' : 'error');
      }}
    >
      <label htmlFor="nl-email" className="text-[0.95rem] font-semibold text-milk/85">{d.footer.newsletter}</label>
      {state === 'done' ? (
        <p className="mt-3 flex items-center gap-2 rounded-[0.625rem] bg-white/8 px-4 py-3.5 font-semibold text-ball"><Icon name="check" size={20} />{d.footer.newsletterDone}</p>
      ) : (
        <div className="mt-3 flex gap-2">
          <input id="nl-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={d.footer.newsletterPlaceholder} autoComplete="email" aria-invalid={state === 'error'} className="h-12 min-w-0 flex-1 rounded-[0.625rem] border border-white/20 bg-white/6 px-4 text-milk placeholder:text-milk/50 focus:border-ball focus:outline-none" />
          <button type="submit" className="btn btn-primary h-12 min-h-0 px-5" disabled={state === 'sending'}>
            <span className="roll" data-label={d.footer.newsletterCta}><span>{d.footer.newsletterCta}</span></span>
          </button>
        </div>
      )}
      {state === 'error' && <p className="mt-2 text-[0.88rem] text-[#f0a37f]">{d.common.error}</p>}
    </form>
  );
}
