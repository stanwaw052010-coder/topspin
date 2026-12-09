'use client';
import Image from 'next/image';
import { useCart, type CartLine } from '@/store/cart';
import { useUI } from '@/store/ui';
import { LLink, useI18n } from '../providers/I18n';
import { Icon } from '../ui/Icon';
import { fmt, money } from '@/lib/i18n';

export function QtyStepper({ value, max, onChange, label }: { value: number; max: number; onChange: (n: number) => void; label: string }) {
  return (
    <div className="inline-flex h-10 items-center rounded-[0.625rem] bg-milk-200" role="group" aria-label={label}>
      <button type="button" className="grid size-10 place-items-center rounded-l-[0.625rem] hover:bg-milk-300 disabled:opacity-35" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="−1">
        <Icon name="minus" size={16} />
      </button>
      <span className="w-8 text-center font-semibold tabular" aria-live="polite">{value}</span>
      <button type="button" className="grid size-10 place-items-center rounded-r-[0.625rem] hover:bg-milk-300 disabled:opacity-35" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="+1">
        <Icon name="plus" size={16} />
      </button>
    </div>
  );
}

export function CartLineItem({ line, compact = false, unavailable = false }: { line: CartLine; compact?: boolean; unavailable?: boolean }) {
  const { d, locale } = useI18n();
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const restore = useCart((s) => s.restore);
  const toast = useUI((s) => s.toast);
  const unit = line.snap.price + (line.stringing?.stringPrice ?? 0);
  return (
    <li className={`flex gap-4 py-4 ${unavailable ? 'opacity-60' : ''}`}>
      <LLink href={`/product/${line.snap.slug}`} className={`relative flex-none overflow-hidden rounded-xl bg-paper ${compact ? 'size-[5.5rem]' : 'size-24 sm:size-28'}`}>
        <Image src={line.snap.image} alt="" fill sizes="112px" className="object-contain p-2" />
      </LLink>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[0.78rem] font-bold tracking-[0.07em] text-ink-soft uppercase">{line.snap.brand}</p>
            <LLink href={`/product/${line.snap.slug}`} className="block font-semibold leading-snug hover:text-court">{line.snap.name}</LLink>
            {line.snap.label && <p className="text-[0.9rem] text-ink-soft">{line.snap.type.includes('racket') ? `${d.product.selectGrip}: ` : ''}{line.snap.label}</p>}
          </div>
          <button
            type="button"
            className="icon-btn -mt-1 -mr-2 size-9 flex-none text-ink-soft hover:bg-milk-200 hover:text-graphite"
            aria-label={`${d.common.remove}: ${line.snap.name}`}
            onClick={() => {
              const l = remove(line.key);
              if (l) toast({ text: d.cart.removed, action: { label: d.common.undo, run: () => restore(l) } });
            }}
          >
            <Icon name="trash" size={18} />
          </button>
        </div>
        {line.stringing && (
          <p className="mt-2 flex items-start gap-2 rounded-lg bg-court-50 px-2.5 py-1.5 text-[0.85rem] text-court-800">
            <Icon name="tension" size={16} className="mt-0.5 flex-none" />
            <span>
              {fmt(d.cart.stringingLine, { string: line.stringing.stringName ?? '—', tension: line.stringing.tension })}
              {line.stringing.stringPrice ? ` · +${money(line.stringing.stringPrice, locale)}` : ''} · {d.cart.stringingLabor}
            </span>
          </p>
        )}
        {unavailable && <p className="error-text">{d.cart.unavailable}</p>}
        <div className="mt-3 flex items-center justify-between gap-3">
          <QtyStepper value={line.qty} max={Math.max(1, line.snap.maxQty)} onChange={(n) => setQty(line.key, n)} label={d.cart.qty} />
          <p className="text-right">
            <span className="block font-bold tabular">{money(unit * line.qty, locale)}</span>
            {line.qty > 1 && <span className="block text-[0.82rem] text-ink-soft tabular">{line.qty} × {money(unit, locale)}</span>}
          </p>
        </div>
      </div>
    </li>
  );
}

export function FreeShipping({ subtotal, threshold }: { subtotal: number; threshold: number }) {
  const { d, locale } = useI18n();
  const left = Math.max(0, threshold - subtotal);
  const pct = Math.min(100, (subtotal / threshold) * 100);
  return (
    <div>
      <p className="flex items-center gap-2 text-[0.95rem] font-semibold">
        <Icon name="truck" size={20} className={left ? 'text-ink-soft' : 'text-court'} />
        {left ? fmt(d.cart.freeLeft, { n: money(left, locale) }) : d.cart.freeReached}
      </p>
      <div className="relative mt-3 h-1.5 rounded-full bg-milk-300" aria-hidden>
        <div className="absolute inset-y-0 left-0 rounded-full bg-court transition-[width] duration-700 ease-[var(--ease-out-expo)]" style={{ width: `${pct}%` }} />
        <span className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ball shadow ring-2 ring-court transition-[left] duration-700 ease-[var(--ease-out-expo)]" style={{ left: `${pct}%` }} />
      </div>
    </div>
  );
}
