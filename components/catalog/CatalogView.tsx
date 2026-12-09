'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { CatalogItem } from '@/lib/catalog/cards';
import { activeCount, applyFilters, emptyState, facetOptions, facetsFor, flagKeys, parseState, priceBounds, serializeState, sortItems, sortKeys, type FacetDef, type FilterState, type FlagKey } from '@/lib/catalog/filters';
import type { CategoryId } from '@/lib/types';
import { ProductCard } from '../product/ProductCard';
import { useI18n } from '../providers/I18n';
import { Icon } from '../ui/Icon';
import { Sheet } from '../ui/Sheet';
import { fmt, money } from '@/lib/i18n';

const PAGE = 24;

export function CatalogView({ items, category, lockedFacet }: { items: CatalogItem[]; category: CategoryId | 'all'; lockedFacet?: { key: string; value: string } }) {
  const { d, locale } = useI18n();
  const defs = useMemo(() => facetsFor(category), [category]);
  const [s, setS] = useState<FilterState>(emptyState);
  const [ready, setReady] = useState(false);
  const [limit, setLimit] = useState(PAGE);
  const [drawer, setDrawer] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);
  const bounds = useMemo(() => priceBounds(items), [items]);

  // read URL once on mount (keeps the page statically rendered with the full list for SEO)
  useEffect(() => {
    const read = () => setS(parseState(new URLSearchParams(window.location.search), defs));
    read();
    setReady(true);
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, [defs]);

  const update = useCallback((next: FilterState) => {
    setS(next);
    setLimit(PAGE);
    const qs = serializeState(next);
    window.history.replaceState(window.history.state, '', `${window.location.pathname}${qs}`);
  }, []);

  const toggleFacet = (key: string, value: string) => {
    const cur = s.facets[key] ?? [];
    const nextVals = cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value];
    update({ ...s, facets: { ...s.facets, [key]: nextVals } });
  };
  const toggleFlag = (k: FlagKey) => update({ ...s, flags: { ...s.flags, [k]: !s.flags[k] } });
  const clear = () => update({ ...emptyState(), sort: s.sort });

  const filtered = useMemo(() => sortItems(applyFilters(items, s, defs), s.sort), [items, s, defs]);
  const shown = filtered.slice(0, limit);
  const nActive = activeCount(s);

  const chips: { label: string; remove: () => void }[] = [];
  for (const fd of defs)
    for (const v of s.facets[fd.key] ?? []) chips.push({ label: fd.valueLabel(v, d, locale), remove: () => toggleFacet(fd.key, v) });
  for (const k of flagKeys) if (s.flags[k]) chips.push({ label: flagLabel(k, d), remove: () => toggleFlag(k) });
  if (s.price) chips.push({ label: `${money(s.price[0], locale)} – ${money(s.price[1], locale)}`, remove: () => update({ ...s, price: undefined }) });

  const levelDef = category === 'rackets' ? defs.find((f) => f.key === 'level') : undefined;
  const sideDefs = defs.filter((f) => f !== levelDef && f.key !== lockedFacet?.key);

  const panel = (
    <FilterPanel defs={sideDefs} items={items} s={s} toggleFacet={toggleFacet} toggleFlag={toggleFlag} setPrice={(p) => update({ ...s, price: p })} bounds={bounds} category={category} />
  );

  return (
    <div ref={topRef}>
      {levelDef && (
        <div className="mb-8">
          <p className="mb-3 text-[0.95rem] font-semibold">{d.catalog.forWhom}</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(['beginner', 'amateur', 'advanced'] as const).map((l) => {
              const on = (s.facets.level ?? []).includes(l);
              const count = facetOptions(items, s, levelDef, defs).find((o) => o.value === l)?.count ?? 0;
              return (
                <button key={l} type="button" aria-pressed={on} onClick={() => toggleFacet('level', l)} className={`group rounded-xl p-4 text-left transition duration-300 ${on ? 'bg-court text-milk' : 'bg-paper hover:ring-1 hover:ring-graphite'}`}>
                  <span className="flex items-center justify-between font-display text-[1.2rem] font-bold tracking-[-0.02em]">
                    {d.levels[l]}
                    <span className={`grid size-6 place-items-center rounded-full text-[0.75rem] font-bold tabular ${on ? 'bg-ball text-graphite' : 'bg-milk-200'}`}>{count}</span>
                  </span>
                  <span className={`mt-1 block text-[0.88rem] leading-snug ${on ? 'text-milk/75' : 'text-ink-soft'}`}>{d.levelsHint[l]}</span>
                </button>
              );
            })}
            <a href={`${locale === 'en' ? '/en' : ''}/catalog/kids`} className="group rounded-xl bg-paper p-4 transition hover:ring-1 hover:ring-graphite">
              <span className="flex items-center justify-between font-display text-[1.2rem] font-bold tracking-[-0.02em]">{d.levels.kid}<Icon name="arrowRight" size={18} /></span>
              <span className="mt-1 block text-[0.88rem] leading-snug text-ink-soft">{d.levelsHint.kid}</span>
            </a>
          </div>
        </div>
      )}

      {/* toolbar */}
      <div className="sticky top-[var(--hdr,0px)] z-20 -mx-4 flex flex-wrap items-center gap-2 bg-milk/92 px-4 py-3 backdrop-blur-md sm:mx-0 sm:px-0 lg:static lg:bg-transparent lg:py-0 lg:backdrop-blur-none">
        <button type="button" className="btn btn-dark btn-sm lg:hidden" onClick={() => setDrawer(true)}>
          <Icon name="filter" size={18} /> {d.catalog.filters}
          {nActive > 0 && <span className="grid size-5 place-items-center rounded-full bg-ball text-[0.72rem] text-graphite tabular">{nActive}</span>}
        </button>
        <p className="mr-auto hidden text-[0.95rem] text-ink-soft lg:block" aria-live="polite">
          {fmt(d.catalog.products, { n: filtered.length })}
        </p>
        <label className="relative ml-auto flex items-center lg:ml-0">
          <span className="sr-only">{d.catalog.sort}</span>
          <Icon name="sort" size={18} className="pointer-events-none absolute left-3" />
          <select value={s.sort} onChange={(e) => update({ ...s, sort: e.target.value as FilterState['sort'] })} className="h-10 appearance-none rounded-lg border-[1.5px] border-line bg-paper pr-9 pl-9 text-[0.95rem] font-semibold hover:border-graphite focus:border-court focus:outline-none">
            {sortKeys.map((k) => (
              <option key={k} value={k}>{d.catalog.sorts[k]}</option>
            ))}
          </select>
          <Icon name="chevronDown" size={16} className="pointer-events-none absolute right-3" />
        </label>
      </div>

      <AnimatePresence initial={false}>
        {chips.length > 0 && (
          <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="mt-3 flex flex-wrap gap-2 overflow-hidden" aria-label={d.catalog.filters}>
            {chips.map((c) => (
              <li key={c.label}>
                <button type="button" onClick={c.remove} className="chip is-active min-h-9 pr-2 text-[0.88rem]">
                  {c.label} <Icon name="close" size={15} />
                </button>
              </li>
            ))}
            <li>
              <button type="button" onClick={clear} className="min-h-9 px-2 text-[0.88rem] font-semibold underline underline-offset-4 hover:text-court">{d.catalog.clearAll}</button>
            </li>
          </motion.ul>
        )}
      </AnimatePresence>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[17rem_1fr] xl:grid-cols-[18.5rem_1fr]">
        <aside className="hidden lg:block" aria-label={d.catalog.filters}>
          <div className="sticky top-[8.5rem] max-h-[calc(100dvh-9.5rem)] overflow-y-auto overscroll-contain pr-2 pb-8">{panel}</div>
        </aside>
        <div>
          <p className="mb-3 text-[0.95rem] text-ink-soft lg:hidden" aria-live="polite">{fmt(d.catalog.products, { n: filtered.length })}</p>
          {filtered.length === 0 ? (
            <div className="rounded-[1rem] bg-paper p-8 text-center sm:p-14">
              <p className="font-display text-[1.7rem] font-bold tracking-[-0.02em]">{d.catalog.empty}</p>
              <p className="mx-auto mt-2 max-w-md text-ink-soft">{d.catalog.emptyHint}</p>
              <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
                <button type="button" className="btn btn-dark" onClick={clear}>{d.catalog.clearAll}</button>
                <a href="https://t.me/topspin_ua" target="_blank" rel="noopener noreferrer" className="btn btn-outline"><Icon name="telegram" size={20} />{d.nav.telegram}</a>
              </div>
            </div>
          ) : (
            <ul className={`grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4 transition-opacity duration-300 ${ready ? 'opacity-100' : 'opacity-100'}`}>
              {shown.map((p, i) => (
                <li key={p.id} className="animate-[page-in_.6s_var(--ease-out-expo)_both]" style={{ animationDelay: `${Math.min(i % PAGE, 12) * 30}ms` }}>
                  <ProductCard p={p} priority={i < 4} sizes="(min-width:1536px) 20vw, (min-width:1280px) 25vw, (min-width:768px) 30vw, 50vw" />
                </li>
              ))}
            </ul>
          )}
          {filtered.length > limit && (
            <div className="mt-10 flex flex-col items-center gap-3">
              <p className="text-[0.92rem] text-ink-soft">{fmt(d.catalog.shown, { a: shown.length, b: filtered.length })}</p>
              <div className="h-1 w-48 overflow-hidden rounded-full bg-milk-300"><div className="h-full rounded-full bg-court" style={{ width: `${(shown.length / filtered.length) * 100}%` }} /></div>
              <button type="button" className="btn btn-outline mt-2" onClick={() => setLimit((l) => l + PAGE)}>{d.catalog.loadMore}</button>
            </div>
          )}
        </div>
      </div>

      <Sheet open={drawer} onClose={() => setDrawer(false)} side="left" title={d.catalog.filters} width="max-w-[24rem]"
        footer={
          <div className="flex gap-2">
            <button type="button" className="btn btn-outline flex-1" onClick={clear}>{d.common.reset}</button>
            <button type="button" className="btn btn-primary flex-[1.4]" onClick={() => setDrawer(false)}>{fmt(d.catalog.showResults, { n: filtered.length })}</button>
          </div>
        }>
        <div className="px-5 pb-6 sm:px-7">
          {levelDef && (
            <FacetBlock title={d.catalog.forWhom} defaultOpen>
              <ChipOptions def={levelDef} items={items} s={s} defs={defs} toggle={toggleFacet} />
            </FacetBlock>
          )}
          {panel}
        </div>
      </Sheet>
    </div>
  );
}

function flagLabel(k: FlagKey, d: ReturnType<typeof useI18n>['d']) {
  return { stock: d.catalog.inStockOnly, showroom: d.catalog.inShowroom, new: d.catalog.newOnly, sale: d.catalog.saleOnly, test: d.catalog.testOnly }[k];
}

function FilterPanel({ defs, items, s, toggleFacet, toggleFlag, setPrice, bounds, category }: { defs: FacetDef[]; items: CatalogItem[]; s: FilterState; toggleFacet: (k: string, v: string) => void; toggleFlag: (k: FlagKey) => void; setPrice: (p?: [number, number]) => void; bounds: [number, number]; category: CategoryId | 'all' }) {
  const { d } = useI18n();
  const flags: FlagKey[] = ['stock', 'showroom', 'new', 'sale', ...(category === 'rackets' || category === 'all' ? (['test'] as FlagKey[]) : [])];
  return (
    <div className="divide-y divide-line">
      <FacetBlock title={d.catalog.availability} defaultOpen>
        <ul className="space-y-1">
          {flags.map((k) => {
            const count = items.filter((it) => (k === 'stock' ? it.inStock : k === 'showroom' ? it.inShowroom : k === 'new' ? it.isNew : k === 'sale' ? !!it.oldPrice : it.testDrive)).length;
            if (!count) return null;
            return (
              <li key={k}>
                <label className="flex cursor-pointer items-center gap-3 rounded-lg py-1.5">
                  <Toggle on={!!s.flags[k]} onChange={() => toggleFlag(k)} />
                  <span className="flex-1 font-medium">{flagLabel(k, d)}</span>
                  <span className="text-[0.85rem] text-ink-soft tabular">{count}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </FacetBlock>
      {bounds[1] > bounds[0] && (
        <FacetBlock title={d.catalog.price} defaultOpen>
          <PriceRange bounds={bounds} value={s.price} onChange={setPrice} />
        </FacetBlock>
      )}
      {defs.map((fd, i) => (
        <FacetBlock key={fd.key} title={fd.label(d)} defaultOpen={i < 4 || !!s.facets[fd.key]?.length}>
          {fd.kind === 'list' ? <ListOptions def={fd} items={items} s={s} defs={defs} toggle={toggleFacet} /> : <ChipOptions def={fd} items={items} s={s} defs={defs} toggle={toggleFacet} grid={fd.kind === 'grid'} />}
        </FacetBlock>
      ))}
    </div>
  );
}

function Toggle({ on, onChange }: { on: boolean; onChange: () => void }) {
  return (
    <span className="relative inline-flex">
      <input type="checkbox" className="peer sr-only" checked={on} onChange={onChange} />
      <span className={`h-6 w-10 rounded-full transition-colors duration-300 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-court ${on ? 'bg-court' : 'bg-milk-300'}`} />
      <span className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-paper shadow transition-transform duration-300 ease-[var(--ease-spring)] ${on ? 'translate-x-4' : ''}`} />
    </span>
  );
}

function FacetBlock({ title, children, defaultOpen = false }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="py-4">
      <h3>
        <button type="button" className="flex w-full items-center justify-between text-left font-sans text-[1rem] font-bold tracking-normal" aria-expanded={open} onClick={() => setOpen(!open)}>
          {title}
          <Icon name="chevronDown" size={18} className={`transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} className="overflow-hidden">
            <div className="pt-3">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function ChipOptions({ def, items, s, defs, toggle, grid }: { def: FacetDef; items: CatalogItem[]; s: FilterState; defs: FacetDef[]; toggle: (k: string, v: string) => void; grid?: boolean }) {
  const { d, locale } = useI18n();
  const opts = facetOptions(items, s, def, defs);
  const sel = s.facets[def.key] ?? [];
  return (
    <div className={grid ? 'grid grid-cols-4 gap-1.5' : 'flex flex-wrap gap-1.5'}>
      {opts.map((o) => {
        const on = sel.includes(o.value);
        return (
          <button key={o.value} type="button" aria-pressed={on} disabled={!on && o.count === 0} onClick={() => toggle(def.key, o.value)} className={`chip min-h-10 px-3 text-[0.9rem] disabled:cursor-not-allowed disabled:opacity-35 ${grid ? 'justify-center px-1' : ''}`}>
            {def.valueLabel(o.value, d, locale)}
            {!grid && <span className={`text-[0.78rem] tabular ${on ? 'text-milk/70' : 'text-ink-soft'}`}>{o.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

function ListOptions({ def, items, s, defs, toggle }: { def: FacetDef; items: CatalogItem[]; s: FilterState; defs: FacetDef[]; toggle: (k: string, v: string) => void }) {
  const { d, locale } = useI18n();
  const opts = facetOptions(items, s, def, defs);
  const sel = s.facets[def.key] ?? [];
  const [all, setAll] = useState(false);
  const list = all ? opts : opts.slice(0, 7);
  return (
    <>
      <ul className="space-y-0.5">
        {list.map((o) => (
          <li key={o.value}>
            <label className={`flex cursor-pointer items-center gap-3 rounded-lg py-1.5 ${o.count === 0 && !sel.includes(o.value) ? 'opacity-40' : ''}`}>
              <input type="checkbox" className="check" checked={sel.includes(o.value)} onChange={() => toggle(def.key, o.value)} disabled={o.count === 0 && !sel.includes(o.value)} />
              <span className="flex-1 font-medium">{def.valueLabel(o.value, d, locale)}</span>
              <span className="text-[0.85rem] text-ink-soft tabular">{o.count}</span>
            </label>
          </li>
        ))}
      </ul>
      {opts.length > 7 && (
        <button type="button" className="mt-2 text-[0.92rem] font-semibold text-court underline underline-offset-4" onClick={() => setAll(!all)}>
          {all ? d.catalog.seoLess : `${d.common.showAll} (${opts.length})`}
        </button>
      )}
    </>
  );
}

function PriceRange({ bounds, value, onChange }: { bounds: [number, number]; value?: [number, number]; onChange: (v?: [number, number]) => void }) {
  const { locale } = useI18n();
  const [lo, hi] = bounds;
  const [v, setV] = useState<[number, number]>(value ?? bounds);
  useEffect(() => setV(value ?? bounds), [value, bounds]);
  const step = hi - lo > 5000 ? 100 : 10;
  const commit = (nv: [number, number]) => {
    const a = Math.max(lo, Math.min(nv[0], nv[1])), b = Math.min(hi, Math.max(nv[0], nv[1]));
    onChange(a <= lo && b >= hi ? undefined : [a, b]);
  };
  const pct = (x: number) => ((x - lo) / (hi - lo)) * 100;
  return (
    <div>
      <div className="relative mx-3 h-7">
        <div className="absolute top-1/2 h-1.5 w-full -translate-y-1/2 rounded-full bg-milk-300" />
        <div className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-court" style={{ left: `${pct(v[0])}%`, right: `${100 - pct(v[1])}%` }} />
        <input type="range" className="range" min={lo} max={hi} step={step} value={v[0]} aria-label="min" onChange={(e) => setV([Math.min(+e.target.value, v[1] - step), v[1]])} onPointerUp={() => commit(v)} onKeyUp={() => commit(v)} />
        <input type="range" className="range" min={lo} max={hi} step={step} value={v[1]} aria-label="max" onChange={(e) => setV([v[0], Math.max(+e.target.value, v[0] + step)])} onPointerUp={() => commit(v)} onKeyUp={() => commit(v)} />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {[0, 1].map((k) => (
          <label key={k} className="relative">
            <span className="sr-only">{k ? 'max' : 'min'}</span>
            <input
              type="number"
              inputMode="numeric"
              className="field min-h-11 py-2 pr-7 text-[0.95rem] tabular"
              value={v[k]}
              min={lo}
              max={hi}
              onChange={(e) => setV(k ? [v[0], +e.target.value] : [+e.target.value, v[1]])}
              onBlur={() => commit(v)}
              onKeyDown={(e) => e.key === 'Enter' && commit(v)}
            />
            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-ink-soft">₴</span>
          </label>
        ))}
      </div>
      <p className="mt-2 text-[0.82rem] text-ink-soft">{money(lo, locale)} – {money(hi, locale)}</p>
    </div>
  );
}
