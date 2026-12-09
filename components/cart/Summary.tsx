'use client';
import { useState } from 'react';
import { useI18n } from '../providers/I18n';
import { Icon } from '../ui/Icon';
import { fmt, money } from '@/lib/i18n';
import type { QuoteDTO } from './useQuote';

export function PromoInput({ value, onApply, q }: { value?: string; onApply: (code?: string) => void; q: QuoteDTO | null }) {
  const { d } = useI18n();
  const [code, setCode] = useState(value ?? '');
  const [open, setOpen] = useState(!!value);
  const reason = q?.promo && !q.promo.ok ? q.promo.reason : undefined;
  const reasonText = reason === 'min' ? `${d.cart.promoInvalid}: ${q?.promo?.description ?? ''}` : reason === 'first' ? (d.cart.promoInvalid + ' — FIRSTSERVE') : reason ? d.cart.promoInvalid : '';
  return (
    <div>
      {!open ? (
        <button type="button" className="flex items-center gap-2 font-semibold text-court underline underline-offset-4" onClick={() => setOpen(true)}>
          <Icon name="tag" size={18} /> {d.cart.promo}
        </button>
      ) : (
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            onApply(code.trim().toUpperCase() || undefined);
          }}
        >
          <label className="sr-only" htmlFor="promo">{d.cart.promo}</label>
          <input id="promo" value={code} onChange={(e) => setCode(e.target.value)} placeholder={d.cart.promoPlaceholder} className="field min-h-11 flex-1 py-2 uppercase" autoCapitalize="characters" aria-invalid={!!reason} />
          <button type="submit" className="btn btn-dark min-h-11">{d.cart.promoApply}</button>
        </form>
      )}
      {q?.promo?.ok && (
        <p className="mt-2 flex items-center justify-between gap-2 text-[0.9rem] font-semibold text-court-600">
          <span className="flex items-center gap-1.5"><Icon name="check" size={16} />{fmt(d.cart.promoApplied, { code: q.promo.code })}</span>
          <button type="button" className="text-ink-soft underline" onClick={() => { setCode(''); onApply(undefined); }}>{d.common.remove}</button>
        </p>
      )}
      {reasonText && <p className="error-text">{reasonText}</p>}
    </div>
  );
}

export function Totals({ q, fallbackSubtotal, showDelivery = true }: { q: QuoteDTO | null; fallbackSubtotal: number; showDelivery?: boolean }) {
  const { d, locale } = useI18n();
  const sub = q?.subtotal ?? fallbackSubtotal;
  return (
    <dl className="space-y-2.5 text-[1rem]">
      <div className="flex justify-between"><dt>{d.cart.subtotal}</dt><dd className="font-semibold tabular">{money(sub, locale)}</dd></div>
      {!!q?.discount && <div className="flex justify-between text-clay-700"><dt>{d.cart.discount}</dt><dd className="font-semibold tabular">−{money(q.discount, locale)}</dd></div>}
      {!!q?.bonusUsed && <div className="flex justify-between text-clay-700"><dt>{d.account.bonuses}</dt><dd className="font-semibold tabular">−{money(q.bonusUsed, locale)}</dd></div>}
      {showDelivery && (
        <div className="flex justify-between gap-4">
          <dt>{d.cart.delivery}</dt>
          <dd className="text-right font-semibold">
            {q?.delivery.method ? (q.delivery.cost === 0 ? <span className="text-court-600">{d.cart.free}</span> : <span className="tabular">{q.delivery.estimated ? '≈ ' : ''}{money(q.delivery.cost, locale)}</span>) : <span className="font-normal text-ink-soft">{d.cart.deliveryCalc}</span>}
          </dd>
        </div>
      )}
      <div className="flex items-baseline justify-between border-t border-line pt-3.5">
        <dt className="text-[1.1rem] font-bold">{d.cart.total}</dt>
        <dd className="font-display text-[1.9rem] leading-none font-bold tracking-[-0.03em] tabular">{money(q?.total ?? sub, locale)}</dd>
      </div>
      {!!q?.bonusEarned && <p className="flex items-center gap-1.5 text-[0.9rem] text-court-600"><Icon name="sparkle" size={16} />{fmt(d.cart.bonusEarn, { n: q.bonusEarned })}</p>}
    </dl>
  );
}
