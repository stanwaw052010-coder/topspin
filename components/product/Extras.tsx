'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import type { ProductCardData } from '@/lib/types';
import { useLists } from '@/store/lists';
import { useUI } from '@/store/ui';
import { useI18n } from '../providers/I18n';
import { ProductCard } from './ProductCard';
import { useAddToCart } from './useAddToCart';
import { Icon } from '../ui/Icon';
import { money } from '@/lib/i18n';
import { DEFAULT_TENSION } from '@/lib/pricing';

export function Rail({ items, title }: { items: ProductCardData[]; title: string }) {
  if (!items.length) return null;
  return (
    <section aria-label={title}>
      <h2 className="text-h2">{title}</h2>
      <div className="scrollbar-none -mx-4 mt-8 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        <ul className="grid auto-cols-[70%] grid-flow-col gap-3 xs:auto-cols-[46%] sm:auto-cols-[31%] lg:auto-cols-[calc((100%-3*1rem)/4)] lg:gap-4">
          {items.map((p) => (
            <li key={p.id}><ProductCard p={p} /></li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function RecentlyViewed({ currentId }: { currentId: string }) {
  const { d, locale } = useI18n();
  const recent = useLists((s) => s.recent);
  const hydrated = useUI((s) => s.hydrated);
  const [items, setItems] = useState<ProductCardData[]>([]);
  useEffect(() => {
    if (!hydrated) return;
    const ids = recent.filter((id) => id !== currentId).slice(0, 8);
    if (!ids.length) return;
    fetch(`/api/products?ids=${ids.join(',')}&locale=${locale}`).then((r) => r.json()).then((j) => setItems(j.items)).catch(() => {});
  }, [hydrated, recent, currentId, locale]);
  return <Rail items={items} title={d.product.recent} />;
}

/** Racket + string with stringing + overgrip in one click. */
export function Bundle({ racket, string, grip }: { racket: ProductCardData; string: ProductCardData; grip: ProductCardData }) {
  const { d, locale } = useI18n();
  const add = useAddToCart();
  const [gripSize, setGripSize] = useState(racket.variants.find((v) => v.stock > 0)?.id ?? '');
  const total = racket.price + string.price + grip.price;
  const parts = [racket, string, grip];
  return (
    <section className="rounded-[1rem] bg-court p-6 text-milk sm:p-10 on-dark" aria-labelledby="bundle-title">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-4">
          <p className="eyebrow text-ball">{d.product.bundle}</p>
          <h2 id="bundle-title" className="mt-3 text-h3">{d.product.bundleHint}</h2>
          <p className="mt-3 text-milk/75">{d.product.stringingFree}</p>
        </div>
        <ul className="flex items-center gap-2 sm:gap-4 lg:col-span-5">
          {parts.map((p, i) => (
            <li key={p.id} className="flex flex-1 items-center gap-2 sm:gap-4">
              {i > 0 && <Icon name="plus" size={20} className="flex-none text-ball" />}
              <div className="flex-1 text-center">
                <div className="relative mx-auto aspect-square w-full max-w-[8rem] rounded-xl bg-milk"><Image src={p.images[0]} alt="" fill sizes="128px" className="object-contain p-2" /></div>
                <p className="mt-2 line-clamp-2 text-[0.85rem] leading-tight font-semibold">{p.brandName} {p.name}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="lg:col-span-3">
          <label className="text-[0.88rem] font-semibold text-milk/80" htmlFor="bundle-grip">{d.product.selectGrip}</label>
          <select id="bundle-grip" className="field mt-2 min-h-11 py-2" value={gripSize} onChange={(e) => setGripSize(e.target.value)}>
            {racket.variants.map((v) => <option key={v.id} value={v.id} disabled={v.stock <= 0}>{v.label}{v.stock <= 0 ? ` — ${d.product.outOfStock}` : ''}</option>)}
          </select>
          <p className="mt-4 font-display text-[2rem] font-bold tabular">{money(total, locale)}</p>
          <button
            type="button"
            className="btn btn-primary mt-3 w-full"
            disabled={!gripSize}
            onClick={(e) => {
              const v = racket.variants.find((x) => x.id === gripSize)!;
              add({ productId: racket.id, variantId: v.id, qty: 1, stringing: { stringId: string.id, tension: DEFAULT_TENSION, stringName: `${string.brandName} ${string.name}`, stringPrice: string.price }, snap: { name: racket.name, brand: racket.brandName, slug: racket.slug, image: racket.images[0], label: v.label, price: racket.price, type: racket.type, maxQty: v.stock } }, e.currentTarget, { silent: true });
              add({ productId: grip.id, variantId: grip.variants[0].id, qty: 1, snap: { name: grip.name, brand: grip.brandName, slug: grip.slug, image: grip.images[0], label: '', price: grip.price, type: grip.type, maxQty: grip.variants[0].stock } }, null);
            }}
          >
            <Icon name="bag" size={18} /> {d.product.bundleAdd}
          </button>
        </div>
      </div>
    </section>
  );
}
