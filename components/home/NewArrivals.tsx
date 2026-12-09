'use client';
import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { ProductCardData } from '@/lib/types';
import { ProductCard } from '../product/ProductCard';
import { useI18n } from '../providers/I18n';

const tabs = ['all', 'rackets', 'shoes', 'apparel', 'padel'] as const;

export function NewArrivals({ items }: { items: (ProductCardData & { cats: string[] })[] }) {
  const { d } = useI18n();
  const [tab, setTab] = useState<(typeof tabs)[number]>('all');
  const list = useMemo(() => (tab === 'all' ? items : items.filter((p) => p.cats.includes(tab))).slice(0, 8), [items, tab]);
  return (
    <div>
      <div role="tablist" aria-label={d.home.newTitle} className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {tabs.map((t) => (
          <button key={t} role="tab" type="button" aria-selected={tab === t} aria-controls="new-panel" className={`chip flex-none ${tab === t ? 'is-active' : ''}`} onClick={() => setTab(t)}>
            {d.home.tabs[t]}
          </button>
        ))}
      </div>
      <div id="new-panel" role="tabpanel" className="scrollbar-none -mx-4 mt-6 overflow-x-auto px-4 pb-2 sm:mx-0 sm:overflow-visible sm:px-0">
        <ul className="grid auto-cols-[72%] grid-flow-col gap-3 xs:auto-cols-[46%] sm:grid-flow-row sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          <AnimatePresence mode="popLayout" initial={false}>
            {list.map((p, i) => (
              <motion.li key={p.id} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0, transition: { delay: i * 0.04, duration: 0.5, ease: [0.16, 1, 0.3, 1] } }} exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.2 } }}>
                <ProductCard p={p} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </div>
  );
}
