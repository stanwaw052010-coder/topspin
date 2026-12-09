'use client';
import Image from 'next/image';
import { useState } from 'react';
import type { ProductCardData } from '@/lib/types';
import { LLink, useI18n } from '../providers/I18n';
import { Icon } from '../ui/Icon';
import { Stars } from '../ui/Stars';
import { useLists } from '@/store/lists';
import { useUI } from '@/store/ui';
import { useAddToCart } from './useAddToCart';
import { money } from '@/lib/i18n';
import { coachPrice } from '@/lib/pricing';

export function ProductCard({ p, priority = false, sizes = '(min-width:1536px) 22vw, (min-width:1024px) 30vw, (min-width:640px) 45vw, 50vw', tone = 'paper' }: { p: ProductCardData; priority?: boolean; sizes?: string; tone?: 'paper' | 'milk' }) {
  const { d, locale } = useI18n();
  const hydrated = useUI((s) => s.hydrated);
  const fav = useLists((s) => s.favorites.includes(p.id));
  const toggleFav = useLists((s) => s.toggleFavorite);
  const toast = useUI((s) => s.toast);
  const user = useUI((s) => s.user);
  const add = useAddToCart();
  const [added, setAdded] = useState<string | null>(null);
  const href = `/product/${p.slug}`;
  const coach = user?.role === 'coach' && p.type !== 'gift-card';
  const shown = coach ? coachPrice(p.minPrice ?? p.price) : (p.minPrice ?? p.price);
  const discount = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  const single = p.variants.length === 1;
  const inStockVariants = p.variants.filter((v) => v.stock > 0);
  const quick = p.variantKind === 'grip' || single;

  const addVariant = (vid: string, el: HTMLElement) => {
    const v = p.variants.find((x) => x.id === vid)!;
    add({ productId: p.id, variantId: v.id, qty: 1, snap: { name: p.name, brand: p.brandName, slug: p.slug, image: p.images[0], label: v.label, price: coach ? coachPrice(v.price ?? p.price) : (v.price ?? p.price), type: p.type, maxQty: v.stock } }, el);
    setAdded(vid);
    setTimeout(() => setAdded(null), 1600);
  };

  return (
    <article className={`pcard group/card relative flex h-full flex-col overflow-hidden rounded-[1rem] ${tone === 'paper' ? 'bg-paper' : 'bg-milk'} transition-shadow duration-500 hover:shadow-[0_24px_50px_-28px_rgba(28,31,30,.35)]`}>
      <div className="relative aspect-[4/4.4] overflow-hidden">
        <LLink href={href} className="absolute inset-0 block" tabIndex={-1} aria-hidden>
          <Image src={p.images[0]} alt="" fill sizes={sizes} priority={priority} className={`pcard-img-a object-contain p-[9%] ${p.images[1] ? 'has-b' : ''}`} />
          {p.images[1] && <Image src={p.images[1]} alt="" fill sizes={sizes} className="pcard-img-b object-contain p-[9%]" />}
        </LLink>
        <div className="pointer-events-none absolute top-3 left-3 flex flex-col items-start gap-1.5">
          {p.isNew && <span className="badge badge-new">{d.common.new}</span>}
          {discount > 0 && <span className="badge badge-sale">−{discount}%</span>}
          {p.isHit && !p.isNew && <span className="badge badge-hit">{d.common.hit}</span>}
          {p.testDrive && <span className="badge badge-test"><Icon name="racket" size={13} />{d.common.test}</span>}
        </div>
        <button
          type="button"
          aria-pressed={hydrated && fav}
          aria-label={fav ? d.product.inFavorites : d.product.favorite}
          onClick={() => {
            const on = toggleFav(p.id);
            toast({ text: on ? `${p.name} — ${d.product.inFavorites.toLowerCase()}` : `${p.name} — ${d.common.remove.toLowerCase()}`, href: on ? { label: d.nav.favorites, to: '/favorites' } : undefined });
          }}
          className={`icon-btn absolute top-2 right-2 z-10 size-10 transition ${hydrated && fav ? 'text-clay-700' : 'text-graphite/70 hover:text-graphite'}`}
        >
          <Icon name={hydrated && fav ? 'heartFill' : 'heart'} size={22} />
        </button>

        {/* desktop hover actions */}
        {p.inStock && quick && (
          <div className="pcard-actions absolute inset-x-3 bottom-3 z-10">
            {single ? (
              <button type="button" className="btn btn-dark btn-sm w-full" onClick={(e) => addVariant(p.variants[0].id, e.currentTarget)}>
                <Icon name={added ? 'check' : 'bag'} size={18} /> {added ? d.product.added : d.product.addToCart}
              </button>
            ) : (
              <div className="flex items-center gap-1.5 rounded-[0.625rem] bg-graphite p-1.5 pl-3 text-milk">
                <span className="mr-auto text-[0.8rem] font-semibold whitespace-nowrap text-milk/75">{d.product.selectGrip}</span>
                {p.variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    disabled={v.stock <= 0}
                    onClick={(e) => addVariant(v.id, e.currentTarget)}
                    className={`h-8 min-w-9 rounded-md px-1.5 text-[0.82rem] font-bold transition ${added === v.id ? 'bg-ball text-graphite' : 'bg-white/10 hover:bg-ball hover:text-graphite'} disabled:cursor-not-allowed disabled:opacity-35 disabled:line-through`}
                    aria-label={`${d.product.addToCart}: ${v.label}`}
                  >
                    {added === v.id ? <Icon name="check" size={16} className="mx-auto" /> : v.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        {p.inStock && (
          <div className="pcard-touch-add absolute right-2.5 bottom-2.5 z-10">
            {single ? (
              <button type="button" className="grid size-11 place-items-center rounded-full bg-graphite text-milk active:scale-95" aria-label={d.product.addToCart} onClick={(e) => addVariant(p.variants[0].id, e.currentTarget)}>
                <Icon name={added ? 'check' : 'plus'} size={20} />
              </button>
            ) : (
              <LLink href={href} className="grid size-11 place-items-center rounded-full bg-graphite text-milk" aria-label={d.product.pickVariant}>
                <Icon name="plus" size={20} />
              </LLink>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col px-4 pt-1 pb-4 sm:px-5 sm:pb-5">
        <p className="text-[0.8rem] font-bold tracking-[0.08em] text-ink-soft uppercase">{p.brandName}</p>
        <h3 className="mt-1 font-display text-[1.06rem] leading-[1.2] font-semibold tracking-[-0.015em] sm:text-[1.15rem]">
          <LLink href={href} className="after:absolute after:inset-0 after:z-0 after:content-[''] focus-visible:outline-none [&:focus-visible]:after:outline-2 [&:focus-visible]:after:outline-court">
            {p.name}
          </LLink>
        </h3>
        {p.keySpecs.length > 0 && <p className="mt-1.5 truncate text-[0.88rem] text-ink-soft">{p.keySpecs.join(' · ')}</p>}
        {p.reviews > 0 && (
          <p className="mt-2 flex items-center gap-1.5 text-[0.85rem] text-ink-soft">
            <Stars value={p.rating} size={13} /> <span className="tabular">{p.rating.toFixed(1)}</span> <span className="text-ink-soft/80">({p.reviews})</span>
          </p>
        )}
        <div className="mt-auto flex flex-wrap items-end justify-between gap-x-3 gap-y-1 pt-3">
          <p className="flex flex-wrap items-baseline gap-x-2">
            {p.minPrice && <span className="text-[0.85rem] text-ink-soft">{d.common.from}</span>}
            <span className={`text-[1.15rem] font-bold tabular sm:text-[1.25rem] ${discount ? 'text-clay-700' : ''}`}>{money(shown, locale)}</span>
            {p.oldPrice && <s className="text-[0.92rem] text-ink-soft tabular">{money(p.oldPrice, locale)}</s>}
            {coach && <span className="badge badge-test">{d.product.coachPrice}</span>}
          </p>
          <p className={`flex items-center gap-1.5 text-[0.82rem] font-semibold ${p.inStock ? 'text-court-600' : 'text-ink-soft'}`}>
            <span className={`size-2 rounded-full ${p.inStock ? (p.inShowroom ? 'bg-court-500' : 'bg-ball-600') : 'bg-milk-300'}`} />
            {p.inStock ? (p.inShowroom ? d.product.inShowroom : d.product.inStock) : d.product.outOfStock}
          </p>
        </div>
      </div>
      {!inStockVariants.length && <span className="sr-only">{d.product.outOfStock}</span>}
    </article>
  );
}
