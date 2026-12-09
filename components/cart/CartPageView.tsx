'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useCart, cartSubtotal } from '@/store/cart';
import { useUI } from '@/store/ui';
import { LLink, useI18n } from '../providers/I18n';
import { CartLineItem, FreeShipping } from './CartLineItem';
import { PromoInput, Totals } from './Summary';
import { useQuote } from './useQuote';
import { Icon } from '../ui/Icon';
import { BallMark } from '../brand/Logo';
import { FREE_SHIPPING_FROM } from '@/lib/pricing';
import { fmt, money } from '@/lib/i18n';
import type { ProductCardData } from '@/lib/types';
import { useAddToCart } from '../product/useAddToCart';

export function CartPageView({ upsell }: { upsell: ProductCardData[] }) {
  const { d, locale } = useI18n();
  const hydrated = useUI((s) => s.hydrated);
  const user = useUI((s) => s.user);
  const lines = useCart((s) => s.lines);
  const promo = useCart((s) => s.promo);
  const setPromo = useCart((s) => s.setPromo);
  const [useBonus, setUseBonus] = useState(false);
  const { q } = useQuote(lines, { promo, useBonus });
  const add = useAddToCart();

  // sync authoritative price/stock back into the cart snapshot
  useEffect(() => {
    if (!q) return;
    const st = useCart.getState();
    let changed = false;
    const next = st.lines.map((l) => {
      const ql = q.lines.find((x) => x.key === l.key);
      if (!ql) return l;
      if (ql.price !== l.snap.price || ql.maxQty !== l.snap.maxQty || (l.stringing && ql.stringing && ql.stringing.stringPrice !== l.stringing.stringPrice)) {
        changed = true;
        return { ...l, snap: { ...l.snap, price: ql.price, maxQty: ql.maxQty }, stringing: l.stringing ? { ...l.stringing, stringPrice: ql.stringing?.stringPrice ?? l.stringing.stringPrice } : undefined };
      }
      return l;
    });
    if (changed) useCart.setState({ lines: next });
  }, [q]);

  if (!hydrated) return <div className="skeleton h-96" />;
  if (!lines.length)
    return (
      <div className="flex flex-col items-center py-16 text-center">
        <BallMark className="float-slow size-24" />
        <h2 className="mt-8 text-h2">{d.cart.empty}</h2>
        <p className="mt-3 max-w-md text-ink-soft">{d.cart.emptyHint}</p>
        <div className="mt-8 flex flex-col gap-2 sm:flex-row">
          <LLink href="/catalog/rackets" className="btn btn-dark btn-lg">{d.cart.toCatalog}</LLink>
          <LLink href="/racket-finder" className="btn btn-outline btn-lg">{d.nav.finder}</LLink>
        </div>
      </div>
    );

  const unavailable = new Set(q?.lines.filter((l) => !l.available).map((l) => l.key));
  const sub = q?.subtotal ?? cartSubtotal(lines);
  const ups = upsell.filter((u) => !lines.some((l) => l.productId === u.id)).slice(0, 3);

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
      <div className="lg:col-span-8">
        <div className="rounded-[1rem] bg-paper p-4 sm:p-5"><FreeShipping subtotal={sub} threshold={FREE_SHIPPING_FROM} /></div>
        <ul className="mt-2 divide-y divide-line">
          {lines.map((l) => <CartLineItem key={l.key} line={l} unavailable={unavailable.has(l.key)} />)}
        </ul>
        {ups.length > 0 && (
          <section className="mt-10" aria-labelledby="upsell-title">
            <h2 id="upsell-title" className="text-h3">{d.cart.upsell}</h2>
            <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {ups.map((u) => (
                <li key={u.id} className="flex items-center gap-3 rounded-xl bg-paper p-3">
                  <span className="relative size-16 flex-none rounded-lg bg-milk"><Image src={u.images[0]} alt="" fill sizes="64px" className="object-contain p-1" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[0.92rem] font-semibold">{u.brandName} {u.name}</span>
                    <span className="block text-[0.9rem] font-bold tabular">{money(u.price, locale)}</span>
                  </span>
                  <button type="button" className="icon-btn size-10 flex-none bg-graphite text-milk" aria-label={`${d.product.addToCart}: ${u.name}`} onClick={(e) => add({ productId: u.id, variantId: u.variants[0].id, qty: 1, snap: { name: u.name, brand: u.brandName, slug: u.slug, image: u.images[0], label: '', price: u.price, type: u.type, maxQty: u.variants[0].stock } }, e.currentTarget)}>
                    <Icon name="plus" size={18} />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <aside className="lg:col-span-4">
        <div className="sticky top-[8.5rem] rounded-[1rem] bg-paper p-5 sm:p-7">
          <PromoInput value={promo} onApply={setPromo} q={q} />
          {user && (q?.bonusAvailable ?? 0) > 0 && (
            <label className="mt-4 flex cursor-pointer items-center gap-3 rounded-lg bg-court-50 p-3">
              <input type="checkbox" className="check" checked={useBonus} onChange={(e) => setUseBonus(e.target.checked)} />
              <span className="text-[0.95rem]">{fmt(d.checkout.useBonus, { n: q!.bonusAvailable })}</span>
            </label>
          )}
          <div className="mt-6"><Totals q={q} fallbackSubtotal={sub} /></div>
          <LLink href="/checkout" className={`btn btn-primary btn-lg mt-6 w-full ${unavailable.size === lines.length ? 'pointer-events-none opacity-50' : ''}`}>
            <span className="roll" data-label={d.cart.checkout}><span>{d.cart.checkout}</span></span><Icon name="arrowRight" size={20} className="btn-icon" />
          </LLink>
          <LLink href="/catalog" className="btn btn-outline mt-2 w-full">{d.cart.continue}</LLink>
          {!user && <p className="mt-4 text-[0.9rem] text-ink-soft"><Icon name="sparkle" size={15} className="mr-1 inline text-court" />{d.account.perks[0]} — <LLink href="/account" className="font-semibold text-court underline">{d.account.login}</LLink></p>}
        </div>
      </aside>
    </div>
  );
}
