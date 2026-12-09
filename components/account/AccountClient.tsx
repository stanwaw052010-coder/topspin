'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useI18n } from '../providers/I18n';
import { Icon } from '../ui/Icon';
import { Field, PhoneField, TextArea, emailValid, postJSON } from '../forms/fields';
import { useUI, type SessionUser } from '@/store/ui';
import { useCart, type CartLine } from '@/store/cart';
import { track } from '@/lib/client/analytics';

/* ---------------- login / register ---------------- */
export function AuthForms({ next }: { next?: string }) {
  const { d, href } = useI18n();
  const a = d.account;
  const router = useRouter();
  const setUI = useUI((s) => s.set);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const e: Record<string, string> = {};
    if (!emailValid(email)) e.email = d.checkout.errors.email;
    if (mode === 'register' && password.length < 8) e.password = a.passwordHint;
    if (mode === 'login' && !password) e.password = a.passwordHint;
    if (mode === 'register' && name.trim().length < 2) e.name = d.checkout.errors.name;
    setErrors(e);
    setMsg(null);
    if (Object.keys(e).length) return;
    setBusy(true);
    const r = await postJSON<{ ok: boolean; user?: SessionUser; error?: string }>(`/api/auth/${mode}`, mode === 'login' ? { email, password } : { email, password, name, phone: phone.replace(/\s/g, '') || undefined });
    setBusy(false);
    if (!r.ok || !r.user) {
      setMsg(r.error === 'invalid' ? a.invalid : r.error === 'exists' ? a.exists : r.error === 'rate_limited' ? d.common.error : d.common.error);
      return;
    }
    track(mode === 'login' ? 'login' : 'sign_up', { method: 'email' });
    setUI({ user: r.user, userLoaded: true });
    const safe = next && next.startsWith('/') && !next.startsWith('//') ? next : null;
    if (safe) router.push(href(safe));
    else router.refresh();
  };

  return (
    <div className="rounded-[1.1rem] bg-paper p-6 shadow-[0_30px_80px_-30px_rgba(28,31,30,.35)] sm:p-9">
      <div className="grid grid-cols-2 rounded-[0.75rem] bg-milk-200 p-1" role="tablist" aria-label={a.title}>
        {(['login', 'register'] as const).map((m) => (
          <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => { setMode(m); setErrors({}); setMsg(null); }} className={`h-11 rounded-[0.6rem] font-semibold transition-colors ${mode === m ? 'bg-paper shadow-sm' : 'text-graphite/70 hover:text-graphite'}`}>
            {m === 'login' ? a.login : a.register}
          </button>
        ))}
      </div>
      <form noValidate onSubmit={(e) => { e.preventDefault(); submit(); }} className="mt-7 space-y-4" key={mode}>
        {mode === 'register' && <Field label={a.name} value={name} onChange={(e) => setName(e.target.value)} error={errors.name} autoComplete="name" />}
        <Field label={a.email} type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} autoComplete="email" inputMode="email" />
        <Field label={a.password} type="password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} hint={mode === 'register' ? a.passwordHint : undefined} />
        {mode === 'register' && <PhoneField label={a.phone} value={phone} onChange={setPhone} optional={d.common.optional} />}
        {msg && <p className="rounded-lg bg-clay-100 p-3 font-semibold text-clay-700" role="alert">{msg}</p>}
        <button type="submit" className="btn btn-dark btn-lg w-full" disabled={busy}>
          {busy ? <span className="size-4 animate-spin rounded-full border-2 border-milk border-t-transparent" /> : null}
          {mode === 'login' ? a.loginCta : a.registerCta}
        </button>
        <p className="text-center text-[0.95rem] text-ink-soft">
          {mode === 'login' ? a.noAccount : a.haveAccount}{' '}
          <button type="button" className="font-semibold text-court underline underline-offset-4" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
            {mode === 'login' ? a.registerCta : a.loginCta}
          </button>
        </p>
      </form>
    </div>
  );
}

/* ---------------- logout ---------------- */
export function LogoutButton({ className = '' }: { className?: string }) {
  const { d } = useI18n();
  const router = useRouter();
  const setUI = useUI((s) => s.set);
  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        await postJSON('/api/auth/logout', {});
        setUI({ user: null });
        router.refresh();
      }}
    >
      <Icon name="logout" size={20} />{d.account.logout}
    </button>
  );
}

/* ---------------- profile ---------------- */
export function ProfileForm({ user }: { user: { name: string; email: string; phone: string; city: string } }) {
  const { d } = useI18n();
  const a = d.account;
  const router = useRouter();
  const setUI = useUI((s) => s.set);
  const toast = useUI((s) => s.toast);
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [city, setCity] = useState(user.city);
  const [err, setErr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  return (
    <form
      noValidate
      className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      onSubmit={async (e) => {
        e.preventDefault();
        if (name.trim().length < 2) return setErr({ name: d.checkout.errors.name });
        setBusy(true);
        const r = await fetch('/api/me', { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name, phone: phone.replace(/\s/g, ''), city }) }).then((x) => x.json()).catch(() => null);
        setBusy(false);
        if (!r?.ok) return setErr(r?.fields?.phone ? { phone: d.checkout.errors.phone } : { form: d.common.error });
        setErr({});
        setUI({ user: r.user });
        toast({ text: a.saved, tone: 'success' });
        router.refresh();
      }}
    >
      <Field className="sm:col-span-2" label={a.name} value={name} onChange={(e) => setName(e.target.value)} error={err.name} autoComplete="name" />
      <Field label={a.email} value={user.email} readOnly disabled />
      <PhoneField label={a.phone} value={phone} onChange={setPhone} error={err.phone} />
      <Field className="sm:col-span-2" label={d.checkout.city} value={city} onChange={(e) => setCity(e.target.value)} autoComplete="address-level2" />
      {err.form && <p className="error-text sm:col-span-2">{err.form}</p>}
      <div className="sm:col-span-2"><button type="submit" className="btn btn-dark" disabled={busy}>{d.common.save}</button></div>
    </form>
  );
}

/* ---------------- notification preferences ---------------- */
export function PrefsForm({ prefs, telegramReady, emailReady }: { prefs: { email: boolean; telegram: boolean; promo: boolean }; telegramReady: boolean; emailReady: boolean }) {
  const { d, locale } = useI18n();
  const uk = locale === 'uk';
  const toast = useUI((s) => s.toast);
  const [p, setP] = useState(prefs);
  const save = async (next: typeof prefs) => {
    setP(next);
    const r = await fetch('/api/me', { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prefs: next }) }).then((x) => x.json()).catch(() => null);
    toast(r?.ok ? { text: d.account.saved, tone: 'success' } : { text: d.common.error, tone: 'error' });
  };
  const rows: { k: keyof typeof prefs; t: string; h: string; ready: boolean }[] = [
    { k: 'email', t: uk ? 'Статус замовлень на email' : 'Order status by email', h: uk ? 'Підтвердження, ТТН, готовність перетяжки' : 'Confirmation, tracking number, stringing ready', ready: emailReady },
    { k: 'telegram', t: uk ? 'Повідомлення в Telegram' : 'Telegram messages', h: uk ? 'Швидше за email — зручно на корті' : 'Faster than email — handy on court', ready: telegramReady },
    { k: 'promo', t: uk ? 'Новинки та акції' : 'New arrivals & offers', h: uk ? 'Раз на місяць, без спаму' : 'Once a month, no spam', ready: emailReady },
  ];
  return (
    <ul className="divide-y divide-line rounded-[1rem] bg-paper">
      {rows.map((r) => (
        <li key={r.k} className="flex items-center justify-between gap-4 p-5">
          <span>
            <span className="block font-semibold">{r.t}</span>
            <span className="block text-[0.95rem] text-ink-soft">{r.h}</span>
            {!r.ready && <span className="badge badge-soft mt-2"><Icon name="plug" size={13} />{d.common.notConnected}</span>}
          </span>
          <button type="button" role="switch" aria-checked={p[r.k]} aria-label={r.t} onClick={() => save({ ...p, [r.k]: !p[r.k] })} className={`relative h-8 w-14 flex-none rounded-full transition-colors ${p[r.k] ? 'bg-court' : 'bg-milk-300'}`}>
            <span className={`absolute top-1 left-1 size-6 rounded-full bg-paper shadow transition-transform duration-300 ease-[var(--ease-spring)] ${p[r.k] ? 'translate-x-6' : ''}`} />
          </button>
        </li>
      ))}
    </ul>
  );
}

/* ---------------- coach application ---------------- */
export function CoachApply({ user, pending }: { user: { name: string; email: string; phone: string; city: string }; pending: boolean }) {
  const { d, locale } = useI18n();
  const uk = locale === 'uk';
  const [open, setOpen] = useState(false);
  const [club, setClub] = useState('');
  const [msg, setMsg] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>(pending ? 'sent' : 'idle');
  if (state === 'sent')
    return <p className="flex items-center gap-2 rounded-xl bg-court-50 p-4 font-semibold text-court"><Icon name="clock" size={20} />{uk ? 'Заявку отримано — перевіримо й відповімо протягом робочого дня.' : 'Application received — we’ll review it within a business day.'}</p>;
  if (!open)
    return <button type="button" onClick={() => setOpen(true)} className="btn btn-outline"><Icon name="medal" size={20} />{d.account.becomeCoach}</button>;
  return (
    <form
      noValidate
      className="grid grid-cols-1 gap-4"
      onSubmit={async (e) => {
        e.preventDefault();
        if (club.trim().length < 2) return;
        setState('sending');
        const r = await postJSON<{ ok: boolean }>('/api/leads', { kind: 'coach', name: user.name, contact: user.phone || user.email, company: club, city: user.city || undefined, message: msg || undefined });
        setState(r.ok ? 'sent' : 'error');
      }}
    >
      <Field label={d.forms.company} value={club} onChange={(e) => setClub(e.target.value)} required error={club && club.trim().length < 2 ? d.forms.company : undefined} />
      <TextArea label={uk ? 'Досвід, кількість учнів' : 'Experience, number of students'} value={msg} onChange={(e) => setMsg(e.target.value)} rows={3} optional={d.common.optional} />
      {state === 'error' && <p className="error-text">{d.common.error}</p>}
      <div><button type="submit" className="btn btn-dark" disabled={state === 'sending'}>{d.forms.send}</button></div>
    </form>
  );
}

/* ---------------- repeat order ---------------- */
export function RepeatOrder({ lines }: { lines: Omit<CartLine, 'key'>[] }) {
  const { locale } = useI18n();
  const add = useCart((s) => s.add);
  const setUI = useUI((s) => s.set);
  return (
    <button
      type="button"
      className="btn btn-outline btn-sm"
      onClick={() => {
        lines.forEach((l) => add(l));
        setUI({ cartOpen: true });
      }}
    >
      <Icon name="refresh" size={18} />{locale === 'uk' ? 'Повторити' : 'Reorder'}
    </button>
  );
}
