'use client';
import { useEffect, useRef, useState } from 'react';
import type { CartLine } from '@/store/cart';
import type { DeliveryMethod, PaymentMethod } from '@/lib/pricing';
import { useI18n } from '../providers/I18n';

export interface QuoteDTO {
  lines: { key: string; productId: string; variantId: string; qty: number; maxQty: number; price: number; available: boolean; lineTotal: number; stringing?: { stringPrice: number } }[];
  subtotal: number;
  discount: number;
  promo?: { code: string; ok: boolean; reason?: string; description?: string };
  bonusAvailable: number;
  bonusUsed: number;
  bonusEarned: number;
  delivery: { method?: DeliveryMethod; cost: number; estimated: boolean };
  total: number;
  coach: boolean;
  payments: { method: PaymentMethod; available: boolean }[];
  gateway: 'liqpay' | 'monobank' | null;
}

/** Server-authoritative pricing for the current cart. */
export function useQuote(lines: CartLine[], opts: { promo?: string; useBonus?: boolean; delivery?: { method: DeliveryMethod; cityRef?: string }; phone?: string }) {
  const { locale } = useI18n();
  const [q, setQ] = useState<QuoteDTO | null>(null);
  const [loading, setLoading] = useState(false);
  const seq = useRef(0);
  const body = JSON.stringify({
    lines: lines.map((l) => ({ productId: l.productId, variantId: l.variantId, qty: l.qty, stringing: l.stringing ? { stringId: l.stringing.stringId, tension: l.stringing.tension } : undefined })),
    promo: opts.promo || undefined,
    useBonus: opts.useBonus,
    delivery: opts.delivery,
    phone: opts.phone,
    locale,
  });
  useEffect(() => {
    if (!lines.length) {
      setQ(null);
      return;
    }
    const n = ++seq.current;
    setLoading(true);
    const t = setTimeout(() => {
      fetch('/api/quote', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body })
        .then((r) => r.json())
        .then((j) => n === seq.current && setQ(j))
        .catch(() => {})
        .finally(() => n === seq.current && setLoading(false));
    }, 180);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [body]);
  return { q, loading };
}
