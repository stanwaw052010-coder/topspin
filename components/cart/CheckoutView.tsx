'use client';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useCart, cartSubtotal } from '@/store/cart';
import { useUI } from '@/store/ui';
import { LLink, useI18n } from '../providers/I18n';
import { Field, PhoneField, TextArea, emailValid, phoneValid, postJSON } from '../forms/fields';
import { PromoInput, Totals } from './Summary';
import { useQuote } from './useQuote';
import { Icon, type IconName } from '../ui/Icon';
import { deliveryMethods, paymentsFor, type DeliveryMethod, type PaymentMethod } from '@/lib/pricing';
import { fmt, money } from '@/lib/i18n';
import { track } from '@/lib/client/analytics';

const dIcons: Record<DeliveryMethod, IconName> = { np_branch: 'box', np_locker: 'box', np_courier: 'truck', ukrposhta: 'mail', kyiv_courier: 'bolt', pickup: 'pin' };
const pIcons: Record<PaymentMethod, IconName> = { card: 'card', applepay: 'card', parts: 'percent', cod: 'box', invoice: 'doc', showroom: 'pin' };

export function CheckoutView({ npConfigured }: { npConfigured: boolean }) {
  const { d, locale, href } = useI18n();
  const router = useRouter();
  const hydrated = useUI((s) => s.hydrated);
  const user = useUI((s) => s.user);
  const lines = useCart((s) => s.lines);
  const promo = useCart((s) => s.promo);
  const setPromo = useCart((s) => s.setPromo);
  const clear = useCart((s) => s.clear);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [method, setMethod] = useState<DeliveryMethod>('np_branch');
  const [city, setCity] = useState('');
  const [cityRef, setCityRef] = useState<string | undefined>();
  const [branch, setBranch] = useState('');
  const [branchRef, setBranchRef] = useState<string | undefined>();
  const [address, setAddress] = useState('');
  const [payment, setPayment] = useState<PaymentMethod>('cod');
  const [comment, setComment] = useState('');
  const [noCall, setNoCall] = useState(false);
  const [agree, setAgree] = useState(false);
  const [useBonus, setUseBonus] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<'idle' | 'sending'>('idle');
  const [serverError, setServerError] = useState<string | null>(null);
  const [payForm, setPayForm] = useState<{ action: string; fields: Record<string, string> } | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const payRef = useRef<HTMLFormElement>(null);

  const { q } = useQuote(lines, { promo, useBonus, delivery: { method, cityRef }, phone: phoneValid(phone) ? phone.replace(/\s/g, '') : undefined });

  useEffect(() => {
    if (user) {
      setName((v) => v || user.name);
      setPhone((v) => v || user.phone);
      setEmail((v) => v || user.email);
      setCity((v) => v || user.city);
    }
  }, [user]);
  useEffect(() => {
    if (hydrated && lines.length) track('begin_checkout', { currency: 'UAH', value: cartSubtotal(lines) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  // keep payment valid for the delivery method / gateway availability
  const avail = (m: PaymentMethod) => q?.payments.find((p) => p.method === m)?.available ?? (paymentsFor(method).includes(m) && !['card', 'applepay', 'parts'].includes(m));
  useEffect(() => {
    if (!avail(payment)) {
      const first = paymentsFor(method).find((m) => avail(m));
      if (first) setPayment(first);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [method, q]);
  useEffect(() => {
    if (payForm) payRef.current?.submit();
  }, [payForm]);

  if (!hydrated) return <div className="skeleton h-[40rem]" />;
  if (!lines.length)
    return (
      <div className="py-16 text-center">
        <p className="text-h3">{d.checkout.errors.empty}</p>
        <LLink href="/catalog" className="btn btn-dark mt-6">{d.cart.toCatalog}</LLink>
      </div>
    );

  const needsCity = method !== 'pickup' && method !== 'kyiv_courier';
  const needsBranch = method === 'np_branch' || method === 'np_locker';
  const needsAddress = method === 'np_courier' || method === 'kyiv_courier' || method === 'ukrposhta';

  const validate = () => {
    const e: Record<string, string> = {};
    if (name.trim().split(/\s+/).length < 1 || name.trim().length < 2) e.name = d.checkout.errors.name;
    if (!phoneValid(phone)) e.phone = d.checkout.errors.phone;
    if (email && !emailValid(email)) e.email = d.checkout.errors.email;
    if (needsCity && !city.trim()) e.city = d.checkout.errors.city;
    if (needsBranch && !branch.trim()) e.branch = d.checkout.errors.branch;
    if (needsAddress && !address.trim()) e.address = d.checkout.errors.address;
    if (!agree) e.agree = d.checkout.errors.agree;
    setErrors(e);
    if (Object.keys(e).length) {
      const first = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], #agree');
      first?.focus();
      first?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return !Object.keys(e).length;
  };

  const submit = async () => {
    setServerError(null);
    if (!validate()) return;
    setState('sending');
    const r = await postJSON<{ ok: boolean; id: string; error?: string; payment?: { type: 'form'; action: string; fields: Record<string, string> } | { type: 'redirect'; url: string } }>('/api/orders', {
      lines: lines.map((l) => ({ productId: l.productId, variantId: l.variantId, qty: l.qty, stringing: l.stringing ? { stringId: l.stringing.stringId, tension: l.stringing.tension } : undefined })),
      customer: { name, phone, email },
      delivery: { method, city: needsCity ? city : undefined, cityRef, branch: needsBranch ? branch : undefined, branchRef, address: needsAddress ? address : undefined },
      payment,
      promo,
      useBonus,
      comment: comment || undefined,
      noCall,
      locale,
    });
    if (!r.ok) {
      setState('idle');
      setServerError(r.error === 'payment_unavailable' ? d.checkout.paymentNotConnected : r.error === 'empty' ? d.cart.unavailable : d.common.error);
      return;
    }
    track('purchase', { transaction_id: r.id, currency: 'UAH', value: q?.total });
    clear();
    if (r.payment?.type === 'form') setPayForm({ action: r.payment.action, fields: r.payment.fields });
    else if (r.payment?.type === 'redirect') window.location.href = r.payment.url;
    else router.push(href(`/checkout/success?order=${r.id}`));
  };

  const methods = deliveryMethods;
  const unavailable = new Set(q?.lines.filter((l) => !l.available).map((l) => l.key));
  const pays = paymentsFor(method);

  return (
    <form ref={formRef} noValidate onSubmit={(e) => { e.preventDefault(); submit(); }} className="grid grid-cols-1 gap-10 lg:grid-cols-12">
      <div className="space-y-10 lg:col-span-7">
        {/* contacts */}
        <Step n={1} title={d.checkout.contacts} aside={!user ? <span className="text-[0.92rem] text-ink-soft">{d.checkout.haveAccount} <LLink href="/account?next=/checkout" className="font-semibold text-court underline underline-offset-4">{d.checkout.login}</LLink></span> : null}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field className="sm:col-span-2" label={d.checkout.name} value={name} onChange={(e) => setName(e.target.value)} error={errors.name} autoComplete="name" required />
            <PhoneField label={d.checkout.phone} value={phone} onChange={setPhone} error={errors.phone} required />
            <Field label={d.checkout.email} type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} autoComplete="email" optional={d.common.optional} hint={d.checkout.emailHint} />
          </div>
        </Step>

        {/* delivery */}
        <Step n={2} title={d.checkout.deliveryTitle}>
          <fieldset>
            <legend className="sr-only">{d.checkout.deliveryTitle}</legend>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {methods.map((m) => (
                <label key={m} className="opt-card">
                  <input type="radio" name="delivery" value={m} checked={method === m} onChange={() => setMethod(m)} className="sr-only" />
                  <span className="opt-dot" aria-hidden />
                  <span className="flex-1">
                    <span className="flex items-center justify-between gap-2 font-semibold">{d.checkout.methods[m]}<Icon name={dIcons[m]} size={18} className="text-ink-soft" /></span>
                    <span className="mt-0.5 block text-[0.88rem] text-ink-soft">{d.checkout.methodHints[m]}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="mt-5 grid gap-4">
            {needsCity && (npConfigured && method.startsWith('np_') ? (
              <NpCity value={city} onPick={(c, ref) => { setCity(c); setCityRef(ref); setBranch(''); setBranchRef(undefined); }} onType={(v) => { setCity(v); setCityRef(undefined); }} error={errors.city} />
            ) : (
              <Field label={d.checkout.city} value={city} onChange={(e) => setCity(e.target.value)} error={errors.city} placeholder={d.checkout.cityPlaceholder} autoComplete="address-level2" />
            ))}
            {needsBranch && (npConfigured && cityRef ? (
              <NpBranch cityRef={cityRef} kind={method === 'np_locker' ? 'locker' : 'branch'} value={branch} onPick={(b, ref) => { setBranch(b); setBranchRef(ref); }} error={errors.branch} />
            ) : (
              <Field label={method === 'np_locker' ? d.checkout.locker : d.checkout.branch} value={branch} onChange={(e) => setBranch(e.target.value)} error={errors.branch} placeholder={d.checkout.branchPlaceholder} />
            ))}
            {needsAddress && <Field label={d.checkout.address} value={address} onChange={(e) => setAddress(e.target.value)} error={errors.address} placeholder={d.checkout.addressPlaceholder} autoComplete="street-address" />}
            {method.startsWith('np_') && !npConfigured && (
              <p className="flex gap-2.5 rounded-xl bg-milk-200 p-3.5 text-[0.9rem] leading-snug"><Icon name="plug" size={18} className="mt-0.5 flex-none text-ink-soft" />{d.checkout.npManual}</p>
            )}
            {method === 'pickup' && (
              <div className="flex items-start gap-3 rounded-xl bg-court-50 p-4">
                <Icon name="pin" className="mt-0.5 flex-none text-court" />
                <p><b>{d.footer.address}</b><br /><span className="text-ink-soft">{d.footer.hours}</span></p>
              </div>
            )}
          </div>
        </Step>

        {/* payment */}
        <Step n={3} title={d.checkout.paymentTitle}>
          <fieldset>
            <legend className="sr-only">{d.checkout.paymentTitle}</legend>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {pays.map((m) => {
                const ok = avail(m);
                return (
                  <label key={m} className="opt-card">
                    <input type="radio" name="payment" value={m} checked={payment === m} disabled={!ok} onChange={() => setPayment(m)} className="sr-only" />
                    <span className="opt-dot" aria-hidden />
                    <span className="flex-1">
                      <span className="flex items-center justify-between gap-2 font-semibold">{d.checkout.payments[m]}<Icon name={pIcons[m]} size={18} className="text-ink-soft" /></span>
                      <span className="mt-0.5 block text-[0.88rem] text-ink-soft">{d.checkout.paymentHints[m]}</span>
                      {!ok && <span className="badge badge-soft mt-2"><Icon name="plug" size={13} />{d.common.notConnected}</span>}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
          {q && !q.gateway && <p className="mt-4 flex gap-2.5 rounded-xl bg-milk-200 p-3.5 text-[0.9rem] leading-snug"><Icon name="info" size={18} className="mt-0.5 flex-none text-ink-soft" />{d.checkout.paymentNotConnected}</p>}
        </Step>

        <Step n={4} title={d.checkout.comment}>
          <TextArea label={d.checkout.comment} value={comment} onChange={(e) => setComment(e.target.value)} placeholder={d.checkout.commentPlaceholder} optional={d.common.optional} rows={3} />
          <label className="mt-4 flex cursor-pointer items-center gap-3">
            <input type="checkbox" className="check" checked={noCall} onChange={(e) => setNoCall(e.target.checked)} />
            <span>{d.checkout.noCall}</span>
          </label>
        </Step>
      </div>

      {/* summary */}
      <aside className="lg:col-span-5">
        <div className="sticky top-[8.5rem] rounded-[1rem] bg-paper p-5 sm:p-7">
          <div className="flex items-center justify-between">
            <h2 className="text-h3">{d.checkout.summary}</h2>
            <LLink href="/cart" className="text-[0.92rem] font-semibold text-court underline underline-offset-4">{d.checkout.edit}</LLink>
          </div>
          <ul className="mt-4 max-h-[18rem] space-y-3 overflow-y-auto pr-1">
            {lines.map((l) => (
              <li key={l.key} className={`flex items-center gap-3 ${unavailable.has(l.key) ? 'opacity-55' : ''}`}>
                <span className="relative size-14 flex-none rounded-lg bg-milk">
                  <Image src={l.snap.image} alt="" fill sizes="56px" className="object-contain p-1" />
                  <span className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-graphite text-[0.7rem] font-bold text-milk tabular">{l.qty}</span>
                </span>
                <span className="min-w-0 flex-1 text-[0.92rem]">
                  <span className="block truncate font-semibold">{l.snap.brand} {l.snap.name}</span>
                  <span className="block truncate text-ink-soft">{[l.snap.label, l.stringing ? `${l.stringing.stringName ?? ''} ${l.stringing.tension} ${d.product.kg}` : ''].filter(Boolean).join(' · ')}</span>
                  {unavailable.has(l.key) && <span className="block text-[0.85rem] font-semibold text-clay-700">{d.product.outOfStock}</span>}
                </span>
                <span className={`text-[0.95rem] font-semibold tabular ${unavailable.has(l.key) ? 'line-through' : ''}`}>{money((l.snap.price + (l.stringing?.stringPrice ?? 0)) * l.qty, locale)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 border-t border-line pt-5">
            <PromoInput value={promo} onApply={setPromo} q={q} />
            {user && (q?.bonusAvailable ?? 0) > 0 && (
              <label className="mt-4 flex cursor-pointer items-center gap-3 rounded-lg bg-court-50 p-3">
                <input type="checkbox" className="check" checked={useBonus} onChange={(e) => setUseBonus(e.target.checked)} />
                <span className="text-[0.95rem]">{fmt(d.checkout.useBonus, { n: q!.bonusAvailable })}</span>
              </label>
            )}
          </div>
          <div className="mt-5"><Totals q={q} fallbackSubtotal={cartSubtotal(lines)} /></div>
          <label className="mt-6 flex cursor-pointer items-start gap-3 text-[0.92rem] leading-snug">
            <input id="agree" type="checkbox" className="check mt-0.5" checked={agree} onChange={(e) => setAgree(e.target.checked)} aria-invalid={!!errors.agree} />
            <span>{d.checkout.agree.split(/(публічної оферти|public offer|політикою конфіденційності|privacy policy)/).map((part, i) =>
              /оферти|offer/.test(part) ? <LLink key={i} href="/terms" className="underline underline-offset-2">{part}</LLink> : /конфіденційності|privacy/.test(part) ? <LLink key={i} href="/privacy" className="underline underline-offset-2">{part}</LLink> : part,
            )}</span>
          </label>
          {errors.agree && <p className="error-text">{errors.agree}</p>}
          {serverError && <p className="mt-4 rounded-lg bg-clay-100 p-3 text-[0.92rem] font-semibold text-clay-700" role="alert">{serverError}</p>}
          <button type="submit" className="btn btn-primary btn-lg mt-5 w-full" disabled={state === 'sending' || (!!q && unavailable.size === lines.length)}>
            {state === 'sending' ? (
              <><span className="size-4 animate-spin rounded-full border-2 border-graphite border-t-transparent" />{d.checkout.placing}</>
            ) : (
              <><span className="roll" data-label={d.checkout.place}><span>{d.checkout.place}</span></span><span className="hidden tabular sm:inline">· {money(q?.total ?? cartSubtotal(lines), locale)}</span></>
            )}
          </button>
        </div>
      </aside>
      {payForm && (
        <form ref={payRef} method="POST" action={payForm.action} acceptCharset="utf-8" className="hidden">
          {Object.entries(payForm.fields).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
        </form>
      )}
    </form>
  );
}

function Step({ n, title, children, aside }: { n: number; title: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <section aria-labelledby={`step-${n}`}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 id={`step-${n}`} className="flex items-center gap-3 text-h3">
          <span className="grid size-9 place-items-center rounded-full bg-graphite font-sans text-[0.95rem] font-bold text-milk tabular">{n}</span>
          {title}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

function useNp<T>(url: string | null) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (!url) return setItems([]);
    setLoading(true);
    const ctl = new AbortController();
    const t = setTimeout(() => {
      fetch(url, { signal: ctl.signal }).then((r) => r.json()).then((j) => setItems(j.items ?? [])).catch(() => {}).finally(() => setLoading(false));
    }, 220);
    return () => {
      clearTimeout(t);
      ctl.abort();
    };
  }, [url]);
  return { items, loading };
}

function NpCity({ value, onPick, onType, error }: { value: string; onPick: (name: string, ref: string) => void; onType: (v: string) => void; error?: string }) {
  const { d } = useI18n();
  const [open, setOpen] = useState(false);
  const { items, loading } = useNp<{ ref: string; name: string; label: string }>(open && value.length >= 2 ? `/api/np?type=cities&q=${encodeURIComponent(value)}` : null);
  return (
    <div className="relative">
      <Field label={d.checkout.city} value={value} onChange={(e) => { onType(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)} error={error} placeholder={d.checkout.cityPlaceholder} autoComplete="off" role="combobox" aria-expanded={open && items.length > 0} />
      {open && (items.length > 0 || loading) && (
        <ul className="absolute inset-x-0 top-full z-20 mt-1 max-h-72 overflow-y-auto rounded-xl bg-paper p-1.5 shadow-xl ring-1 ring-line" role="listbox">
          {loading && <li className="px-3 py-2 text-ink-soft">{d.checkout.npSearching}</li>}
          {items.map((c) => (
            <li key={c.ref} role="option" aria-selected={false}>
              <button type="button" className="w-full rounded-lg px-3 py-2 text-left hover:bg-milk-200" onMouseDown={(e) => e.preventDefault()} onClick={() => { onPick(c.name, c.ref); setOpen(false); }}>{c.label}</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function NpBranch({ cityRef, kind, value, onPick, error }: { cityRef: string; kind: 'branch' | 'locker'; value: string; onPick: (name: string, ref?: string) => void; error?: string }) {
  const { d } = useI18n();
  const [q, setQ] = useState(value);
  const [open, setOpen] = useState(false);
  const { items, loading } = useNp<{ ref: string; name: string }>(open ? `/api/np?type=warehouses&cityRef=${cityRef}&kind=${kind}&q=${encodeURIComponent(q)}` : null);
  return (
    <div className="relative">
      <Field label={kind === 'locker' ? d.checkout.locker : d.checkout.branch} value={q} onChange={(e) => { setQ(e.target.value); onPick(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)} error={error} placeholder={d.checkout.branchPlaceholder} autoComplete="off" role="combobox" aria-expanded={open && items.length > 0} />
      {open && (items.length > 0 || loading) && (
        <ul className="absolute inset-x-0 top-full z-20 mt-1 max-h-72 overflow-y-auto rounded-xl bg-paper p-1.5 shadow-xl ring-1 ring-line" role="listbox">
          {loading && <li className="px-3 py-2 text-ink-soft">{d.checkout.npSearching}</li>}
          {items.map((w) => (
            <li key={w.ref} role="option" aria-selected={false}>
              <button type="button" className="w-full rounded-lg px-3 py-2 text-left text-[0.95rem] hover:bg-milk-200" onMouseDown={(e) => e.preventDefault()} onClick={() => { setQ(w.name); onPick(w.name, w.ref); setOpen(false); }}>{w.name}</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
