'use client';
import { useCallback } from 'react';
import { useUI } from '@/store/ui';
import { useCart, cartSubtotal, cartCount } from '@/store/cart';
import { Sheet } from '../ui/Sheet';
import { LLink, useI18n } from '../providers/I18n';
import { CartLineItem, FreeShipping } from './CartLineItem';
import { Icon } from '../ui/Icon';
import { BallMark } from '../brand/Logo';
import { money } from '@/lib/i18n';
import { FREE_SHIPPING_FROM } from '@/lib/pricing';

export function CartDrawer() {
  const open = useUI((s) => s.cartOpen);
  const set = useUI((s) => s.set);
  const lines = useCart((s) => s.lines);
  const { d, locale } = useI18n();
  const close = useCallback(() => set({ cartOpen: false }), [set]);
  const subtotal = cartSubtotal(lines);
  const n = cartCount(lines);

  return (
    <Sheet
      open={open}
      onClose={close}
      title={
        <span className="flex items-baseline gap-2">
          {d.cart.title} {n > 0 && <span className="text-[1rem] font-semibold text-ink-soft tabular">{n}</span>}
        </span>
      }
      footer={
        lines.length ? (
          <div>
            <div className="flex items-baseline justify-between">
              <span className="font-semibold">{d.cart.subtotal}</span>
              <span className="text-[1.4rem] font-bold tabular">{money(subtotal, locale)}</span>
            </div>
            <p className="mt-1 text-[0.88rem] text-ink-soft">{d.cart.delivery}: {subtotal >= FREE_SHIPPING_FROM ? d.cart.free : d.cart.deliveryCalc}</p>
            <div className="mt-4 grid gap-2">
              <LLink href="/checkout" onClick={close} className="btn btn-primary btn-lg w-full">
                <span className="roll" data-label={d.cart.checkout}><span>{d.cart.checkout}</span></span>
                <Icon name="arrowRight" size={20} className="btn-icon" />
              </LLink>
              <LLink href="/cart" onClick={close} className="btn btn-outline w-full">{d.cart.viewCart}</LLink>
            </div>
          </div>
        ) : undefined
      }
    >
      {lines.length ? (
        <div className="px-5 sm:px-7">
          <div className="rounded-xl bg-paper p-4">
            <FreeShipping subtotal={subtotal} threshold={FREE_SHIPPING_FROM} />
          </div>
          <ul className="divide-y divide-line">
            {lines.map((l) => (
              <CartLineItem key={l.key} line={l} compact />
            ))}
          </ul>
        </div>
      ) : (
        <div className="flex h-full flex-col items-center justify-center px-8 pb-16 text-center">
          <BallMark className="float-slow size-20" />
          <p className="mt-6 font-display text-[1.6rem] font-bold tracking-[-0.02em]">{d.cart.empty}</p>
          <p className="mt-2 text-ink-soft">{d.cart.emptyHint}</p>
          <div className="mt-6 grid w-full max-w-xs gap-2">
            <LLink href="/catalog/rackets" onClick={close} className="btn btn-dark">{d.cart.toCatalog}</LLink>
            <LLink href="/racket-finder" onClick={close} className="btn btn-outline">{d.nav.finder}</LLink>
          </div>
        </div>
      )}
    </Sheet>
  );
}
