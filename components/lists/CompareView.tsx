'use client';
import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { LLink, useI18n } from '../providers/I18n';
import { Icon } from '../ui/Icon';
import { Stars } from '../ui/Stars';
import { useLists, COMPARE_MAX } from '@/store/lists';
import { useUI } from '@/store/ui';
import { money } from '@/lib/i18n';
import { coachPrice } from '@/lib/pricing';
import type { PlayProfile, ProductCardData } from '@/lib/types';
import type { SpecRow } from '@/lib/catalog/specs';

interface Item { card: ProductCardData; specs: SpecRow[]; play: PlayProfile | null }

export function CompareView() {
  const { d, locale } = useI18n();
  const c = d.compare;
  const ids = useLists((s) => s.compare);
  const toggle = useLists((s) => s.toggleCompare);
  const clear = useLists((s) => s.clearCompare);
  const group = useLists((s) => s.compareGroup);
  const hydrated = useUI((s) => s.hydrated);
  const user = useUI((s) => s.user);
  const [items, setItems] = useState<Item[] | null>(null);
  const [onlyDiff, setOnlyDiff] = useState(false);

  useEffect(() => {
    if (!hydrated) return;
    if (!ids.length) return setItems([]);
    fetch(`/api/compare?ids=${ids.join(',')}&locale=${locale}`)
      .then((r) => r.json())
      .then((j) => setItems(j.items))
      .catch(() => setItems([]));
  }, [hydrated, ids, locale]);

  const list = (items ?? []).filter((x) => ids.includes(x.card.id));
  const rows = useMemo(() => {
    const keys: { key: string; label: string; hint?: string }[] = [];
    for (const it of list) for (const r of it.specs) if (!keys.some((k) => k.key === r.key)) keys.push({ key: r.key, label: r.label, hint: r.hint });
    return keys.map((k) => {
      const values = list.map((it) => it.specs.find((r) => r.key === k.key)?.value ?? '—');
      return { ...k, values, diff: new Set(values).size > 1 };
    });
  }, [list]);
  const hasPlay = list.some((x) => x.play);
  const playKeys: (keyof PlayProfile)[] = ['power', 'control', 'spin', 'comfort'];

  if (!hydrated || items === null) return <div className="skeleton h-[32rem]" />;
  if (!list.length)
    return (
      <div className="flex flex-col items-center rounded-[1.1rem] bg-paper px-6 py-16 text-center sm:py-24">
        <span className="grid size-20 place-items-center rounded-full bg-milk-200"><Icon name="compare" size={36} /></span>
        <p className="mt-6 max-w-lg text-[1.2rem]">{c.empty}</p>
        <LLink href="/catalog/rackets" className="btn btn-dark mt-8">{d.cart.toCatalog}</LLink>
      </div>
    );

  const cols = `minmax(9.5rem,13rem) repeat(${list.length}, minmax(11.5rem, 1fr))`;
  const shown = onlyDiff ? rows.filter((r) => r.diff) : rows;
  const best = (k: keyof PlayProfile) => Math.max(...list.map((x) => x.play?.[k] ?? 0));

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-[1.1rem] text-ink-soft tabular">{list.length} / {COMPARE_MAX}</p>
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex cursor-pointer items-center gap-3 font-semibold">
            <button type="button" role="switch" aria-checked={onlyDiff} onClick={() => setOnlyDiff((v) => !v)} className={`relative h-7 w-12 rounded-full transition-colors ${onlyDiff ? 'bg-court' : 'bg-milk-300'}`}>
              <span className={`absolute top-0.5 left-0.5 size-6 rounded-full bg-paper shadow transition-transform duration-300 ${onlyDiff ? 'translate-x-5' : ''}`} />
            </button>
            {c.onlyDiff}
          </label>
          <button type="button" onClick={clear} className="inline-flex items-center gap-1.5 font-semibold text-ink-soft hover:text-graphite"><Icon name="trash" size={18} />{c.clear}</button>
        </div>
      </div>

      <div className="scrollbar-none -mx-4 mt-6 overflow-x-auto px-4 pb-4 sm:mx-0 sm:px-0">
        <div role="table" aria-label={c.title} className="min-w-max rounded-[1rem] bg-paper" style={{ minWidth: '100%' }}>
          {/* products */}
          <div role="row" className="sticky top-0 grid border-b border-line" style={{ gridTemplateColumns: cols }}>
            <div role="columnheader" className="sticky left-0 z-10 bg-paper p-4" />
            {list.map(({ card: p }) => {
              const price = user?.role === 'coach' ? coachPrice(p.minPrice ?? p.price) : (p.minPrice ?? p.price);
              return (
                <div key={p.id} role="columnheader" className="relative border-l border-line p-4">
                  <button type="button" onClick={() => toggle(p.id, group ?? '')} className="absolute top-3 right-3 z-10 grid size-9 place-items-center rounded-full bg-milk-200 hover:bg-graphite hover:text-milk" aria-label={`${d.common.remove} ${p.name}`}>
                    <Icon name="close" size={16} />
                  </button>
                  <LLink href={`/product/${p.slug}`} className="group block">
                    <span className="relative block aspect-square rounded-[0.75rem] bg-milk">
                      <Image src={p.images[0]} alt={`${p.brandName} ${p.name}`} fill sizes="200px" className="object-contain p-[10%] transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-105" />
                    </span>
                    <span className="eyebrow mt-3 block">{p.brandName}</span>
                    <span className="mt-0.5 block font-display text-[1.15rem] leading-tight font-bold tracking-tight group-hover:underline">{p.name}</span>
                  </LLink>
                  <span className="mt-1.5 flex items-center gap-1.5 text-[0.88rem] text-ink-soft"><Stars value={p.rating} size={13} /> {p.reviews}</span>
                  <p className="mt-2 font-display text-[1.3rem] font-bold tabular">{p.minPrice && p.minPrice !== p.price ? `${locale === 'uk' ? 'від' : 'from'} ` : ''}{money(price, locale)}</p>
                  <p className={`mt-1 text-[0.9rem] font-semibold ${p.inStock ? 'text-court' : 'text-clay-700'}`}>{p.inStock ? d.product.inStock : d.product.outOfStock}</p>
                  <LLink href={`/product/${p.slug}`} className="btn btn-dark btn-sm mt-3 w-full">{d.common.more}</LLink>
                </div>
              );
            })}
          </div>

          {/* play profile */}
          {hasPlay && !onlyDiff && (
            <div role="rowgroup">
              {playKeys.map((k) => (
                <div key={k} role="row" className="grid border-b border-line" style={{ gridTemplateColumns: cols }}>
                  <div role="rowheader" className="sticky left-0 z-10 bg-paper p-4 font-semibold">{d.product[k]}</div>
                  {list.map((x) => {
                    const v = x.play?.[k] ?? 0;
                    return (
                      <div key={x.card.id} role="cell" className="flex items-center gap-3 border-l border-line p-4">
                        <span className="h-2 flex-1 overflow-hidden rounded-full bg-milk-200"><span className={`block h-full rounded-full ${v === best(k) ? 'bg-court' : 'bg-graphite/45'}`} style={{ width: `${v * 10}%` }} /></span>
                        <span className="w-6 text-right font-semibold tabular">{v || '—'}</span>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          )}

          {/* specs */}
          <div role="rowgroup">
            {shown.map((r) => (
              <div key={r.key} role="row" className={`grid border-b border-line last:border-0 ${r.diff ? '' : 'text-graphite/75'}`} style={{ gridTemplateColumns: cols }}>
                <div role="rowheader" className="sticky left-0 z-10 bg-paper p-4">
                  <span className="font-semibold">{r.label}</span>
                  {r.hint && <span className="mt-0.5 block text-[0.85rem] leading-snug text-ink-soft">{r.hint}</span>}
                </div>
                {r.values.map((v, i) => (
                  <div key={i} role="cell" className={`border-l border-line p-4 ${r.diff ? 'font-semibold' : ''}`}>{v}</div>
                ))}
              </div>
            ))}
            {onlyDiff && !shown.length && <p className="p-6 text-ink-soft">{locale === 'uk' ? 'Характеристики однакові.' : 'The specs are identical.'}</p>}
          </div>
        </div>
      </div>
      {list.length < COMPARE_MAX && (
        <LLink href={group === 'string' ? '/catalog/strings' : group === 'tennis-racket' || !group ? '/catalog/rackets' : '/catalog'} className="mt-6 inline-flex items-center gap-2 font-semibold text-court">
          <Icon name="plus" size={18} />{locale === 'uk' ? 'Додати ще товар' : 'Add another item'}
        </LLink>
      )}
    </>
  );
}
