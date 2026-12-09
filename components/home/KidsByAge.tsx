'use client';
import { useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import { LLink, useI18n } from '../providers/I18n';
import { Icon } from '../ui/Icon';
import { money } from '@/lib/i18n';
import type { ProductCardData } from '@/lib/types';

const rows = [
  { k: 'a4', age: '4–5', min: 4, max: 5, inch: 19, height: '100–115', ball: 'red', ballHex: '#d9492f' },
  { k: 'a6', age: '6–7', min: 6, max: 7, inch: 21, height: '115–125', ball: 'red', ballHex: '#d9492f' },
  { k: 'a8', age: '8–9', min: 8, max: 9, inch: 23, height: '125–140', ball: 'orange', ballHex: '#ef8a35' },
  { k: 'a10', age: '10–11', min: 10, max: 11, inch: 25, height: '140–150', ball: 'green', ballHex: '#7cb342' },
  { k: 'a12', age: '12+', min: 12, max: 14, inch: 26, height: '150+', ball: 'green', ballHex: '#7cb342' },
] as const;

export function KidsByAge({ items }: { items: (ProductCardData & { ages?: [number, number] })[] }) {
  const { d, locale } = useI18n();
  const [sel, setSel] = useState(1);
  const r = rows[sel];
  const match = items.filter((p) => p.ages && p.ages[0] <= r.max && p.ages[1] >= r.min);
  const v = d.product.values as Record<string, string>;
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-5">
        <p className="text-[0.95rem] font-semibold">{d.home.kidsAge}</p>
        <div role="radiogroup" aria-label={d.home.kidsAge} className="mt-3 grid grid-cols-5 gap-1.5 rounded-xl bg-paper p-1.5">
          {rows.map((x, k) => (
            <button key={x.k} type="button" role="radio" aria-checked={sel === k} onClick={() => setSel(k)} className={`relative h-12 rounded-lg text-[1rem] font-bold tabular transition-colors ${sel === k ? 'text-milk' : 'hover:bg-milk-200'}`}>
              {sel === k && <motion.span layoutId="age-pill" className="absolute inset-0 rounded-lg bg-court" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
              <span className="relative">{x.age}</span>
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.dl key={r.k} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35 }} className="mt-6 grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-paper p-4">
              <dt className="text-[0.85rem] text-ink-soft">{d.home.kidsLength}</dt>
              <dd className="mt-1 font-display text-[2.2rem] leading-none font-bold tracking-[-0.04em]">{r.inch}&quot;</dd>
            </div>
            <div className="rounded-xl bg-paper p-4">
              <dt className="text-[0.85rem] text-ink-soft">{locale === 'uk' ? 'Зріст, см' : 'Height, cm'}</dt>
              <dd className="mt-1 font-display text-[1.6rem] leading-none font-bold tracking-[-0.03em] tabular">{r.height}</dd>
            </div>
            <div className="rounded-xl bg-paper p-4">
              <dt className="text-[0.85rem] text-ink-soft">{d.home.kidsBall}</dt>
              <dd className="mt-1.5 flex items-center gap-2 font-semibold leading-tight">
                <span className="size-5 flex-none rounded-full" style={{ background: `radial-gradient(circle at 35% 35%, #fff6, transparent 50%), ${r.ballHex}` }} />
                <span className="text-[0.92rem]">{v[r.ball]}</span>
              </dd>
            </div>
          </motion.dl>
        </AnimatePresence>
        {/* length scale */}
        <div className="mt-6 rounded-xl bg-paper p-4" aria-hidden>
          <div className="relative h-10">
            {rows.map((x, k) => (
              <span key={x.k} className={`absolute top-0 flex h-full flex-col items-center justify-end text-[0.75rem] font-semibold transition-colors ${k <= sel ? 'text-graphite' : 'text-ink-soft/50'}`} style={{ left: `${((x.inch - 17) / 10) * 100}%` }}>
                <span className={`mb-1 w-px ${k === sel ? 'h-5 bg-court' : 'h-3 bg-current'}`} />
                {x.inch}&quot;
              </span>
            ))}
            <motion.span className="absolute top-0 left-0 h-1.5 rounded-full bg-court" animate={{ width: `${((r.inch - 17) / 10) * 100}%` }} transition={{ type: 'spring', stiffness: 200, damping: 30 }} />
          </div>
        </div>
        <LLink href={`/catalog/kids?ages=${r.k}`} className="btn btn-dark mt-6">
          {d.home.kidsCta} <Icon name="arrowRight" size={18} className="btn-icon" />
        </LLink>
      </div>
      <div className="lg:col-span-7">
        <ul className="grid grid-cols-2 gap-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {match.slice(0, 2).map((p) => (
              <motion.li key={p.id} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}>
                <LLink href={`/product/${p.slug}`} className="group flex h-full flex-col rounded-[1rem] bg-paper p-4 sm:p-6">
                  <span className="relative block aspect-square">
                    <Image src={p.images[0]} alt="" fill sizes="(min-width:1024px) 26vw, 45vw" className="object-contain transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-105 group-hover:-rotate-3" />
                  </span>
                  <span className="mt-3 text-[0.78rem] font-bold tracking-[0.07em] text-ink-soft uppercase">{p.brandName}</span>
                  <span className="font-display text-[1.15rem] leading-tight font-semibold">{p.name}</span>
                  <span className="mt-auto pt-2 font-bold tabular">{money(p.price, locale)}</span>
                </LLink>
              </motion.li>
            ))}
          </AnimatePresence>
          {match.length === 0 && <li className="col-span-2 rounded-xl bg-paper p-8 text-ink-soft">{d.catalog.empty}</li>}
        </ul>
      </div>
    </div>
  );
}
