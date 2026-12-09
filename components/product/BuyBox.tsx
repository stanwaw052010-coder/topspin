'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import type { ProductDetail, StringOption } from './types';
import { useI18n, LLink } from '../providers/I18n';
import { Icon } from '../ui/Icon';
import { Stars } from '../ui/Stars';
import { Sheet } from '../ui/Sheet';
import { Field, PhoneField, phoneValid, postJSON } from '../forms/fields';
import { QtyStepper } from '../cart/CartLineItem';
import { useLists } from '@/store/lists';
import { useUI } from '@/store/ui';
import { useAddToCart } from './useAddToCart';
import { fmt, money, plural } from '@/lib/i18n';
import { bonusFor, coachPrice, DEFAULT_TENSION, kgToLb } from '@/lib/pricing';
import { track } from '@/lib/client/analytics';

export function BuyBox({ p, strings, compareGroup }: { p: ProductDetail; strings: StringOption[]; compareGroup: string }) {
  const { d, locale } = useI18n();
  const user = useUI((s) => s.user);
  const hydrated = useUI((s) => s.hydrated);
  const toast = useUI((s) => s.toast);
  const fav = useLists((s) => s.favorites.includes(p.id));
  const inCompare = useLists((s) => s.compare.includes(p.id));
  const toggleFav = useLists((s) => s.toggleFavorite);
  const toggleCompare = useLists((s) => s.toggleCompare);
  const pushRecent = useLists((s) => s.pushRecent);
  const add = useAddToCart();

  const firstAvailable = p.variants.find((v) => v.stock > 0) ?? p.variants[0];
  const [vid, setVid] = useState<string | null>(p.variants.length === 1 ? p.variants[0].id : p.variantKind === 'denomination' ? firstAvailable.id : null);
  const [qty, setQty] = useState(1);
  const [stringOn, setStringOn] = useState(false);
  const [stringId, setStringId] = useState<string | null>(strings.find((s) => s.inStock)?.id ?? null);
  const [tension, setTension] = useState(DEFAULT_TENSION);
  const [pickError, setPickError] = useState(false);
  const [modal, setModal] = useState<null | 'quick' | 'notify' | 'test' | 'guide'>(null);
  useEffect(() => {
    if (p.testDrive && window.location.hash === '#test-drive') setModal('test');
  }, [p.testDrive]);
  const addBtn = useRef<HTMLButtonElement>(null);
  const [showSticky, setShowSticky] = useState(false);

  useEffect(() => {
    pushRecent(p.id);
    track('view_item', { currency: 'UAH', value: p.price, items: [{ item_id: p.id, item_name: p.name, item_brand: p.brandName, price: p.price }] });
  }, [p.id, p.name, p.brandName, p.price, pushRecent]);

  useEffect(() => {
    const el = addBtn.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShowSticky(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    document.documentElement.style.setProperty('--fab-offset', showSticky ? '4.75rem' : '0px');
    return () => document.documentElement.style.setProperty('--fab-offset', '0px');
  }, [showSticky]);

  const v = p.variants.find((x) => x.id === vid);
  const coach = user?.role === 'coach' && p.type !== 'gift-card';
  const base = v?.price ?? p.price;
  const unit = coach ? coachPrice(base) : base;
  const str = stringOn ? strings.find((s) => s.id === stringId) : undefined;
  const strPrice = str ? (coach ? coachPrice(str.price) : str.price) : 0;
  const total = (unit + strPrice) * qty;
  const canString = p.type === 'tennis-racket';
  const outOfStock = !p.variants.some((x) => x.stock > 0);
  const selectedOut = v ? v.stock <= 0 : false;
  const multi = p.variants.length > 1;
  const kindLabel = { grip: d.product.selectGrip, size: d.product.selectSize, color: d.product.selectColor, denomination: d.product.selectDenomination }[p.variantKind ?? 'size'];
  const discount = p.oldPrice ? p.oldPrice - p.price : 0;

  const doAdd = (from?: HTMLElement | null) => {
    if (!v) {
      setPickError(true);
      document.getElementById('variant-picker')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    add(
      {
        productId: p.id,
        variantId: v.id,
        qty,
        stringing: canString && stringOn ? { stringId: str?.id ?? null, tension, stringName: str ? `${str.brand} ${str.name}` : undefined, stringPrice: strPrice } : undefined,
        snap: { name: p.name, brand: p.brandName, slug: p.slug, image: p.images[0], label: v.label, price: unit, type: p.type, maxQty: p.type === 'gift-card' ? 20 : v.stock },
      },
      from ?? addBtn.current,
    );
  };

  const stockLine = v ? (
    v.stock <= 0 ? (
      <span className="text-ink-soft">{d.product.outOfStock}</span>
    ) : (
      <>
        <span className="flex items-center gap-1.5 text-court-600"><span className="size-2 rounded-full bg-court-500" />{v.stock <= 2 && p.type !== 'gift-card' ? fmt(d.product.lowStock, { n: v.stock }) : d.product.inStock}</span>
        <span className="text-ink-soft">·</span>
        <span className={v.showroom ? 'font-semibold' : 'text-ink-soft'}>{v.showroom ? d.product.inShowroom : d.product.notInShowroom}</span>
      </>
    )
  ) : outOfStock ? (
    <span className="text-ink-soft">{d.product.outOfStock}</span>
  ) : (
    <span className="flex items-center gap-1.5 text-court-600"><span className="size-2 rounded-full bg-court-500" />{d.product.inStock}</span>
  );

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <LLink href={`/catalog/${p.category}?brand=${p.brand}`} className="eyebrow text-ink-soft hover:text-graphite">{p.brandName}</LLink>
        <span className="text-[0.85rem] text-ink-soft">{d.product.sku}: <span className="tabular">{v?.id ?? p.sku}</span></span>
      </div>
      <h1 className="mt-2 text-[clamp(2rem,1.4rem+2.2vw,3.4rem)] leading-[0.98] tracking-[-0.04em]">{p.name}</h1>
      <p className="mt-3 text-[1.08rem] text-ink-soft">{p.tagline}</p>
      {p.reviews > 0 && (
        <a href="#reviews" className="mt-3 inline-flex items-center gap-2 text-[0.95rem] hover:text-court">
          <Stars value={p.rating} size={16} /> <b className="tabular">{p.rating.toFixed(1)}</b>
          <span className="text-ink-soft underline underline-offset-4">{p.reviews} {plural(p.reviews, locale, { uk: ['відгук', 'відгуки', 'відгуків'], en: ['review', 'reviews'] })}</span>
        </a>
      )}

      {/* price */}
      <div className="mt-6 flex flex-wrap items-end gap-x-4 gap-y-2">
        <p className={`font-display text-[2.4rem] leading-none font-bold tracking-[-0.03em] tabular ${p.oldPrice ? 'text-clay-700' : ''}`}>
          {!v && multi && p.variants.some((x) => x.price) ? `${d.common.from} ` : ''}
          {money(unit, locale)}
        </p>
        {p.oldPrice && <s className="pb-1 text-[1.15rem] text-ink-soft tabular">{money(p.oldPrice, locale)}</s>}
        {discount > 0 && <span className="badge badge-sale mb-1.5">{fmt(d.product.save, { n: money(discount, locale) })}</span>}
        {coach && <span className="badge badge-test mb-1.5">{d.product.coachPrice}</span>}
      </div>
      <p className="mt-2 flex items-center gap-2 text-[0.92rem] text-ink-soft">
        <Icon name="sparkle" size={16} className="text-court" /> {fmt(d.product.bonus, { n: bonusFor(unit) })}
      </p>

      {/* variants */}
      {multi && (
        <fieldset id="variant-picker" className="mt-7">
          <div className="flex items-center justify-between gap-4">
            <legend className="font-semibold">{kindLabel}{v ? `: ${v.label}` : ''}</legend>
            {(p.variantKind === 'grip' || p.variantKind === 'size') && (
              <button type="button" className="text-[0.92rem] font-semibold text-court underline underline-offset-4" onClick={() => setModal('guide')}>
                {p.variantKind === 'grip' ? d.product.gripGuide : d.product.sizeGuide}
              </button>
            )}
          </div>
          <div className={`mt-3 flex flex-wrap gap-2 ${pickError && !v ? 'rounded-xl ring-2 ring-clay-700 ring-offset-4 ring-offset-milk' : ''}`} role="radiogroup" aria-label={kindLabel}>
            {p.variants.map((x) => {
              const on = vid === x.id;
              const out = x.stock <= 0;
              return (
                <button
                  key={x.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => { setVid(x.id); setPickError(false); setQty(1); }}
                  className={`relative min-h-12 min-w-14 rounded-[0.625rem] border-[1.5px] px-3.5 text-[0.98rem] font-semibold transition ${on ? 'border-graphite bg-graphite text-milk' : 'border-line bg-paper hover:border-graphite'} ${out && !on ? 'text-ink-soft' : ''}`}
                >
                  <span className={out ? 'line-through decoration-1' : ''}>{x.label}</span>
                  {!out && x.showroom && <span className={`absolute top-1 right-1 size-1.5 rounded-full ${on ? 'bg-ball' : 'bg-court-500'}`} aria-hidden />}
                  {out && <span className="sr-only"> — {d.product.outOfStock}</span>}
                </button>
              );
            })}
          </div>
          <AnimatePresence>{pickError && !v && <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="error-text" role="alert">{d.product.pickVariant}</motion.p>}</AnimatePresence>
        </fieldset>
      )}

      <p className="mt-4 flex flex-wrap items-center gap-2 text-[0.95rem]">{stockLine}</p>

      {/* stringing option */}
      {canString && !outOfStock && (
        <div className={`mt-6 overflow-hidden rounded-[1rem] transition-colors ${stringOn ? 'bg-court text-milk on-dark' : 'bg-paper'}`}>
          <label className="flex cursor-pointer items-start gap-4 p-4 sm:p-5">
            <input type="checkbox" className="check mt-0.5" checked={stringOn} onChange={(e) => setStringOn(e.target.checked)} />
            <span className="flex-1">
              <span className="flex flex-wrap items-center gap-2 font-semibold">
                <Icon name="tension" size={20} className={stringOn ? 'text-ball' : 'text-court'} /> {d.product.stringing}
                <span className="badge badge-new">{d.product.stringingFree}</span>
              </span>
              <span className={`mt-1 block text-[0.92rem] ${stringOn ? 'text-milk/80' : 'text-ink-soft'}`}>{d.product.stringingHint}</span>
            </span>
          </label>
          <AnimatePresence initial={false}>
            {stringOn && (
              <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }} className="overflow-hidden">
                <div className="px-4 pb-5 sm:px-5">
                  <p className="text-[0.92rem] font-semibold text-milk/80">{d.product.chooseString}</p>
                  <ul className="mt-2 grid gap-1.5" role="radiogroup" aria-label={d.product.chooseString}>
                    {strings.map((s) => (
                      <li key={s.id}>
                        <button type="button" role="radio" aria-checked={stringId === s.id} disabled={!s.inStock} onClick={() => setStringId(s.id)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition disabled:opacity-40 ${stringId === s.id ? 'bg-milk text-graphite' : 'bg-white/8 hover:bg-white/14'}`}>
                          <span className="relative size-10 flex-none overflow-hidden rounded-lg bg-milk"><Image src={s.image} alt="" fill sizes="40px" className="object-contain p-0.5" /></span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-semibold">{s.brand} {s.name}</span>
                            <span className={`block text-[0.82rem] ${stringId === s.id ? 'text-ink-soft' : 'text-milk/65'}`}>{(d.product.values as Record<string, string>)[s.material]} · {s.gauge.toFixed(2)} mm</span>
                          </span>
                          <span className="font-bold tabular">+{money(coach ? coachPrice(s.price) : s.price, locale)}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-5">
                    <div className="flex items-baseline justify-between">
                      <label htmlFor="tension" className="text-[0.92rem] font-semibold text-milk/80">{d.product.tension}</label>
                      <span className="font-display text-[1.5rem] font-bold tabular">{tension} {d.product.kg} <span className="text-[0.95rem] font-semibold text-milk/60">· {kgToLb(tension)} {d.product.lb}</span></span>
                    </div>
                    <input id="tension" type="range" min={18} max={30} step={0.5} value={tension} onChange={(e) => setTension(+e.target.value)} className="range-single mt-3" style={{ ['--p' as string]: `${((tension - 18) / 12) * 100}%` }} />
                    <div className="mt-1 flex justify-between text-[0.78rem] text-milk/55 tabular"><span>18</span><span>24</span><span>30</span></div>
                    <p className="mt-2 text-[0.88rem] text-milk/75">{d.product.tensionHint}</p>
                  </div>
                  <p className="mt-4 flex gap-2 rounded-lg bg-clay/25 p-3 text-[0.88rem] leading-snug text-milk"><Icon name="info" size={18} className="mt-0.5 flex-none" />{d.product.stringingWarn}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* actions */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {!outOfStock && p.type !== 'tennis-racket' && p.type !== 'junior-racket' && p.type !== 'padel-racket' && (
          <QtyStepper value={qty} max={Math.max(1, v ? (p.type === 'gift-card' ? 20 : v.stock) : 1)} onChange={setQty} label={d.cart.qty} />
        )}
        {selectedOut || outOfStock ? (
          <button type="button" ref={addBtn} className="btn btn-dark btn-lg min-w-0 flex-1" onClick={() => setModal('notify')}>
            <Icon name="bell" size={20} /> <span className="truncate">{d.product.notify}</span>
          </button>
        ) : (
          <button type="button" ref={addBtn} className="btn btn-primary btn-lg min-w-0 flex-1" onClick={(e) => doAdd(e.currentTarget)}>
            <Icon name="bag" size={20} />
            <span className="roll" data-label={`${d.product.addToCart} · ${money(total, locale)}`}><span>{d.product.addToCart} · {money(total, locale)}</span></span>
          </button>
        )}
        <button type="button" className={`icon-btn size-14 flex-none rounded-xl border-[1.5px] ${hydrated && fav ? 'border-clay-700 text-clay-700' : 'border-line hover:border-graphite'}`} aria-pressed={hydrated && fav} aria-label={fav ? d.product.inFavorites : d.product.favorite} onClick={() => { const on = toggleFav(p.id); toast({ text: on ? d.product.inFavorites : d.common.remove, href: on ? { label: d.nav.favorites, to: '/favorites' } : undefined }); }}>
          <Icon name={hydrated && fav ? 'heartFill' : 'heart'} />
        </button>
        <button type="button" className={`icon-btn size-14 flex-none rounded-xl border-[1.5px] ${hydrated && inCompare ? 'border-court bg-court text-milk' : 'border-line hover:border-graphite'}`} aria-pressed={hydrated && inCompare} aria-label={inCompare ? d.product.inCompare : d.product.compare} onClick={() => {
          const r = toggleCompare(p.id, compareGroup);
          if (r === 'max') toast({ text: d.compare.max, tone: 'error', href: { label: d.nav.compare, to: '/compare' } });
          else if (r === 'replaced') toast({ text: d.compare.otherCategory, href: { label: d.nav.compare, to: '/compare' } });
          else if (r === 'added') toast({ text: d.compare.added, href: { label: d.nav.compare, to: '/compare' } });
        }}>
          <Icon name="compare" />
        </button>
      </div>
      {!outOfStock && !selectedOut && (
        <button type="button" className="btn btn-outline mt-2 w-full" onClick={() => (v ? setModal('quick') : doAdd())}>
          <Icon name="bolt" size={18} /> {d.product.buyOneClick}
        </button>
      )}
      {p.testDrive && (
        <button type="button" onClick={() => setModal('test')} className="mt-3 flex w-full items-center gap-3 rounded-xl bg-court-50 p-3.5 text-left transition hover:bg-court-100">
          <span className="grid size-10 flex-none place-items-center rounded-lg bg-court text-ball"><Icon name="racket" /></span>
          <span className="flex-1">
            <span className="block font-semibold">{d.product.testDrive}</span>
            <span className="block text-[0.88rem] text-ink-soft">{d.product.testDriveHint}</span>
          </span>
          <Icon name="arrowRight" size={18} />
        </button>
      )}

      {/* trust */}
      <ul className="mt-7 space-y-2.5 border-t border-line pt-6 text-[0.95rem]">
        {d.product.deliveryInfo.map((t, i) => (
          <li key={t} className="flex gap-3"><Icon name={(['truck', 'bolt', 'pin', 'gift'] as const)[i]} size={20} className="mt-0.5 flex-none text-court" />{t}</li>
        ))}
        <li className="flex gap-3"><Icon name="shield" size={20} className="mt-0.5 flex-none text-court" />{d.product.original}</li>
        <li className="flex gap-3"><Icon name="refresh" size={20} className="mt-0.5 flex-none text-court" /><span>{d.product.returnInfo} <LLink href="/returns" className="font-semibold underline underline-offset-4">{d.common.more}</LLink></span></li>
      </ul>

      {/* mobile / scrolled sticky bar */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {showSticky && (
              <motion.div initial={{ y: '110%' }} animate={{ y: 0 }} exit={{ y: '110%' }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }} className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-milk/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md">
                <div className="container-x flex h-[4.5rem] items-center gap-3">
                  <div className="relative hidden size-12 flex-none overflow-hidden rounded-lg bg-paper sm:block"><Image src={p.images[0]} alt="" fill sizes="48px" className="object-contain p-1" /></div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[0.9rem] font-semibold">{p.brandName} {p.name}</p>
                    <p className="font-bold tabular">{money(total, locale)}{v ? <span className="ml-2 text-[0.85rem] font-medium text-ink-soft">{v.label}</span> : null}</p>
                  </div>
                  {selectedOut || outOfStock ? (
                    <button type="button" className="btn btn-dark" onClick={() => setModal('notify')}><Icon name="bell" size={18} /><span className="hidden xs:inline">{d.product.notify}</span></button>
                  ) : (
                    <button type="button" className="btn btn-primary" onClick={(e) => (v ? doAdd(e.currentTarget) : document.getElementById('variant-picker')?.scrollIntoView({ behavior: 'smooth', block: 'center' }))}>
                      <Icon name="bag" size={18} /> {v ? d.product.addToCart : kindLabel}
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}

      <QuickOrder open={modal === 'quick'} onClose={() => setModal(null)} p={p} variantId={v?.id} />
      <Notify open={modal === 'notify'} onClose={() => setModal(null)} p={p} variantId={v?.id} />
      <TestDrive open={modal === 'test'} onClose={() => setModal(null)} p={p} />
      <SizeGuide open={modal === 'guide'} onClose={() => setModal(null)} kind={p.variantKind === 'grip' ? 'grip' : p.type === 'shoes' ? 'shoes' : 'apparel'} />
    </div>
  );
}

/* ------------------------------------------------------------------ */

function Done({ text }: { text: string }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center py-6 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-ball"><Icon name="check" size={30} strokeWidth={2.2} /></span>
      <p className="mt-4 max-w-sm text-[1.05rem] font-semibold">{text}</p>
    </motion.div>
  );
}

function QuickOrder({ open, onClose, p, variantId }: { open: boolean; onClose: () => void; p: ProductDetail; variantId?: string }) {
  const { d, locale } = useI18n();
  const user = useUI((s) => s.user);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [id, setId] = useState('');
  useEffect(() => {
    if (open && user) {
      setName((n) => n || user.name);
      setPhone((ph) => ph || user.phone);
    }
    if (!open) setState((s) => (s === 'done' ? 'idle' : s));
  }, [open, user]);
  return (
    <Sheet open={open} onClose={onClose} side="center" title={d.product.quickTitle} width="max-w-[28rem]">
      <div className="px-5 pb-6 sm:px-7">
        {state === 'done' ? (
          <Done text={fmt(d.product.quickDone, { id })} />
        ) : (
          <form
            noValidate
            onSubmit={async (e) => {
              e.preventDefault();
              if (!phoneValid(phone)) return setErr(d.checkout.errors.phone);
              setErr(null);
              setState('sending');
              const r = await postJSON<{ ok: boolean; id: string }>('/api/quick-order', { productId: p.id, variantId, name, phone, locale });
              if (r.ok) {
                setId(r.id);
                setState('done');
                track('generate_lead', { value: p.price, currency: 'UAH' });
              } else {
                setState('idle');
                setErr(d.common.error);
              }
            }}
          >
            <p className="text-ink-soft">{d.product.quickText}</p>
            <div className="mt-5 grid gap-4">
              <Field label={d.forms.name} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" optional={d.common.optional} />
              <PhoneField label={d.forms.phone} value={phone} onChange={setPhone} error={err ?? undefined} data-autofocus required />
            </div>
            <button type="submit" className="btn btn-primary btn-lg mt-6 w-full" disabled={state === 'sending'}>{state === 'sending' ? d.common.sending : d.product.buyOneClick}</button>
            <p className="mt-3 text-[0.85rem] text-ink-soft">{d.forms.consent}</p>
          </form>
        )}
      </div>
    </Sheet>
  );
}

function Notify({ open, onClose, p, variantId }: { open: boolean; onClose: () => void; p: ProductDetail; variantId?: string }) {
  const { d } = useI18n();
  const user = useUI((s) => s.user);
  const [contact, setContact] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  useEffect(() => {
    if (open && user) setContact((c) => c || user.email);
  }, [open, user]);
  return (
    <Sheet open={open} onClose={onClose} side="center" title={d.product.notifyTitle} width="max-w-[28rem]">
      <div className="px-5 pb-6 sm:px-7">
        {state === 'done' ? (
          <Done text={d.product.notifyDone} />
        ) : (
          <form
            noValidate
            onSubmit={async (e) => {
              e.preventDefault();
              if (contact.trim().length < 5) return setErr(d.common.required);
              setState('sending');
              const r = await postJSON('/api/notify', { productId: p.id, variantId, contact: contact.trim() });
              if (r.ok) setState('done');
              else {
                setState('idle');
                setErr(r.status === 422 ? d.checkout.errors.email : d.common.error);
              }
            }}
          >
            <p className="text-ink-soft">{fmt(d.product.notifyText, { name: p.name })}</p>
            <Field className="mt-5" label={d.forms.contact} value={contact} onChange={(e) => setContact(e.target.value)} error={err ?? undefined} data-autofocus autoComplete="email" />
            <button type="submit" className="btn btn-dark btn-lg mt-6 w-full" disabled={state === 'sending'}><Icon name="bell" size={20} />{d.product.notify}</button>
          </form>
        )}
      </div>
    </Sheet>
  );
}

function TestDrive({ open, onClose, p }: { open: boolean; onClose: () => void; p: ProductDetail }) {
  const { d, locale } = useI18n();
  const user = useUI((s) => s.user);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [err, setErr] = useState<{ name?: string; phone?: string }>({});
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  useEffect(() => {
    if (open && user) {
      setName((n) => n || user.name);
      setPhone((ph) => ph || user.phone);
    }
  }, [open, user]);
  return (
    <Sheet open={open} onClose={onClose} side="center" title={d.product.testDrive} width="max-w-[28rem]">
      <div className="px-5 pb-6 sm:px-7">
        {state === 'done' ? (
          <Done text={d.forms.sent} />
        ) : (
          <form
            noValidate
            onSubmit={async (e) => {
              e.preventDefault();
              const er = { name: name.trim().length < 2 ? d.checkout.errors.name : undefined, phone: phoneValid(phone) ? undefined : d.checkout.errors.phone };
              setErr(er);
              if (er.name || er.phone) return;
              setState('sending');
              const r = await postJSON('/api/leads', { kind: 'test', name, contact: phone, message: `${p.brandName} ${p.name} (${p.slug})` });
              setState(r.ok ? 'done' : 'idle');
            }}
          >
            <p className="text-ink-soft">{d.product.testDriveHint} {locale === 'uk' ? 'Застава — вартість ракетки або документ; 1 доба безкоштовно.' : 'Deposit: the racket price or an ID; first day free.'}</p>
            <div className="mt-5 grid gap-4">
              <Field label={d.forms.name} value={name} onChange={(e) => setName(e.target.value)} error={err.name} autoComplete="name" data-autofocus />
              <PhoneField label={d.forms.phone} value={phone} onChange={setPhone} error={err.phone} />
            </div>
            <button type="submit" className="btn btn-court btn-lg mt-6 w-full" disabled={state === 'sending'}>{d.forms.send}</button>
          </form>
        )}
      </div>
    </Sheet>
  );
}

function SizeGuide({ open, onClose, kind }: { open: boolean; onClose: () => void; kind: 'grip' | 'shoes' | 'apparel' }) {
  const { d, locale } = useI18n();
  const uk = locale === 'uk';
  const tables = useMemo(
    () => ({
      grip: {
        head: [uk ? 'Розмір' : 'Size', uk ? 'Окружність' : 'Circumference', uk ? 'Довжина долоні*' : 'Palm length*'],
        rows: [['L0', '100 mm (4")', uk ? 'діти' : 'kids'], ['L1', '103 mm (4 1/8")', '< 10 cm'], ['L2', '106 mm (4 1/4")', '10–10.5 cm'], ['L3', '110 mm (4 3/8")', '10.5–11 cm'], ['L4', '113 mm (4 1/2")', '> 11 cm']],
        note: uk ? '* Відстань від середньої складки долоні до кінчика безіменного пальця. Між розмірами — беріть менший і додайте обмотку.' : '* From the middle palm crease to the tip of the ring finger. Between sizes — take the smaller one and add an overgrip.',
      },
      shoes: {
        head: ['EU', 'US M', 'US W', uk ? 'Устілка, см' : 'Insole, cm'],
        rows: [['36', '4', '5.5', '22.5'], ['37', '5', '6.5', '23.5'], ['38', '5.5', '7', '24'], ['39', '6.5', '8', '25'], ['40', '7', '8.5', '25.5'], ['41', '8', '9.5', '26'], ['42', '8.5', '10', '26.5'], ['43', '9.5', '11', '27.5'], ['44', '10', '11.5', '28'], ['45', '11', '12.5', '29'], ['46', '12', '13.5', '29.5']],
        note: uk ? 'Тенісне взуття сідає щільніше за бігове. Якщо між розмірами — беріть більший.' : 'Tennis shoes fit snugger than running shoes. Between sizes — go half a size up.',
      },
      apparel: {
        head: [uk ? 'Розмір' : 'Size', uk ? 'Груди, см' : 'Chest, cm', uk ? 'Талія, см' : 'Waist, cm'],
        rows: [['XS', '82–88', '68–74'], ['S', '88–94', '74–80'], ['M', '94–100', '80–86'], ['L', '100–106', '86–92'], ['XL', '106–112', '92–98'], ['XXL', '112–118', '98–104']],
        note: uk ? 'Сумніваєтесь? Напишіть нам у Telegram — підкажемо за вашими мірками.' : 'Not sure? Message us on Telegram with your measurements.',
      },
    }),
    [uk],
  );
  const t = tables[kind];
  return (
    <Sheet open={open} onClose={onClose} side="right" title={kind === 'grip' ? d.product.gripGuide : d.product.sizeGuide}>
      <div className="px-5 pb-8 sm:px-7">
        {kind === 'grip' && (
          <svg viewBox="0 0 320 150" className="mb-5 w-full rounded-xl bg-paper p-4" aria-hidden>
            <path d="M40 120 C 40 60, 90 30, 150 30 L 270 30 C 285 30, 290 40, 290 50 L 290 70 C 290 80, 285 88, 270 88 L 175 88 C 160 88, 150 98, 150 112 L 150 130" fill="none" stroke="#1c1f1e" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M152 60 L 285 60" stroke="#1e4d3a" strokeWidth="2" strokeDasharray="5 5" />
            <path d="M 214 52 L 214 68" stroke="#1e4d3a" strokeWidth="2" />
            <circle cx="152" cy="60" r="5" fill="#d7f24a" stroke="#1c1f1e" strokeWidth="1.5" />
            <circle cx="285" cy="60" r="5" fill="#d7f24a" stroke="#1c1f1e" strokeWidth="1.5" />
          </svg>
        )}
        <table className="w-full text-left text-[0.95rem]">
          <thead>
            <tr className="border-b-2 border-graphite">{t.head.map((h) => <th key={h} className="py-2 pr-3 font-semibold">{h}</th>)}</tr>
          </thead>
          <tbody>
            {t.rows.map((r) => (
              <tr key={r[0]} className="border-b border-line">{r.map((c, k) => <td key={k} className={`py-2.5 pr-3 tabular ${k === 0 ? 'font-bold' : ''}`}>{c}</td>)}</tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 text-[0.92rem] text-ink-soft">{t.note}</p>
      </div>
    </Sheet>
  );
}
