'use client';
import { useEffect, useState } from 'react';
import { LLink, useI18n } from '../providers/I18n';
import { Icon } from '../ui/Icon';
import { ProductCard } from '../product/ProductCard';
import { useLists } from '@/store/lists';
import { useUI } from '@/store/ui';
import { useCart } from '@/store/cart';
import { coachPrice } from '@/lib/pricing';
import { fmt, plural } from '@/lib/i18n';
import type { ProductCardData } from '@/lib/types';

export function FavoritesView() {
  const { d, locale } = useI18n();
  const ids = useLists((s) => s.favorites);
  const hydrated = useUI((s) => s.hydrated);
  const user = useUI((s) => s.user);
  const setUI = useUI((s) => s.set);
  const toast = useUI((s) => s.toast);
  const add = useCart((s) => s.add);
  const [items, setItems] = useState<ProductCardData[] | null>(null);

  useEffect(() => {
    if (!hydrated) return;
    if (!ids.length) return setItems([]);
    fetch(`/api/products?ids=${ids.join(',')}&locale=${locale}`)
      .then((r) => r.json())
      .then((j) => setItems(j.items))
      .catch(() => setItems([]));
  }, [hydrated, ids, locale]);

  const list = (items ?? []).filter((p) => ids.includes(p.id));
  const quick = list.filter((p) => p.inStock && p.variants.filter((v) => v.stock > 0).length === 1 && p.type !== 'gift-card');

  if (!hydrated || items === null)
    return <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{Array.from({ length: 4 }, (_, i) => <span key={i} className="skeleton aspect-[3/4.4]" />)}</div>;

  if (!list.length)
    return (
      <div className="flex flex-col items-center rounded-[1.1rem] bg-paper px-6 py-16 text-center sm:py-24">
        <span className="grid size-20 place-items-center rounded-full bg-milk-200"><Icon name="heart" size={36} /></span>
        <p className="mt-6 max-w-md text-[1.2rem]">{d.favorites.empty}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <LLink href="/catalog" className="btn btn-dark">{d.cart.toCatalog}</LLink>
          <LLink href="/racket-finder" className="btn btn-outline">{d.nav.finder}</LLink>
        </div>
      </div>
    );

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-[1.1rem] text-ink-soft">{list.length} {plural(list.length, locale, { uk: ['товар', 'товари', 'товарів'], en: ['item', 'items'] })}</p>
        {quick.length > 0 && (
          <button
            type="button"
            className="btn btn-dark"
            onClick={() => {
              for (const p of quick) {
                const v = p.variants.find((x) => x.stock > 0)!;
                const price = user?.role === 'coach' ? coachPrice(p.price) : p.price;
                add({ productId: p.id, variantId: v.id, qty: 1, snap: { name: p.name, brand: p.brandName, slug: p.slug, image: p.images[0], label: v.label, price, type: p.type, maxQty: v.stock } });
              }
              setUI({ cartOpen: true });
              if (quick.length < list.length) toast({ text: fmt(locale === 'uk' ? 'Додано {n}. Для решти оберіть розмір на сторінці товару.' : 'Added {n}. Pick a size on the product page for the rest.', { n: quick.length }) });
            }}
          >
            <Icon name="bag" size={20} />{d.favorites.addAll}{quick.length < list.length ? ` (${quick.length})` : ''}
          </button>
        )}
      </div>
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {list.map((p) => <li key={p.id}><ProductCard p={p} /></li>)}
      </ul>
    </>
  );
}
