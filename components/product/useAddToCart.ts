'use client';
import { useCallback } from 'react';
import { useCart, type CartLine } from '@/store/cart';
import { useUI } from '@/store/ui';
import { useI18n } from '../providers/I18n';
import { flyToCart } from '@/lib/client/fly';
import { fmt } from '@/lib/i18n';
import { track } from '@/lib/client/analytics';

export function useAddToCart() {
  const add = useCart((s) => s.add);
  const toast = useUI((s) => s.toast);
  const { d } = useI18n();
  return useCallback(
    (line: Omit<CartLine, 'key'>, from?: HTMLElement | null, opts: { silent?: boolean } = {}) => {
      add(line);
      flyToCart(from ?? null);
      track('add_to_cart', { currency: 'UAH', value: line.snap.price * line.qty, items: [{ item_id: line.productId, item_name: line.snap.name, item_brand: line.snap.brand, item_variant: line.snap.label, price: line.snap.price, quantity: line.qty }] });
      if (!opts.silent) toast({ text: fmt(d.cart.addedToast, { name: line.snap.name }), tone: 'success', href: { label: d.cart.checkout, to: '/checkout' } });
    },
    [add, toast, d],
  );
}
