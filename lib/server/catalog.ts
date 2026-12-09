import 'server-only';
import { seedProducts } from '../data/products';
import { brandMap } from '../data/brands';
import { db } from './db';
import type { CategoryId, Locale, Product, ProductCardData, Review } from '../types';
import { cardFromProduct, type CatalogItem, catalogItemFromProduct } from '../catalog/cards';

/** All products with admin overrides applied (price, stock, flags, copy). */
export function getProducts({ includeHidden = false } = {}): Product[] {
  const d = db();
  const list = [...seedProducts, ...d.customProducts].map((p) => {
    const o = d.productOverrides[p.id];
    if (!o) return p;
    return {
      ...p,
      price: o.price ?? p.price,
      oldPrice: o.oldPrice === null ? undefined : (o.oldPrice ?? p.oldPrice),
      hidden: o.hidden ?? p.hidden,
      isNew: o.isNew ?? p.isNew,
      isHit: o.isHit ?? p.isHit,
      tagline: o.tagline ?? p.tagline,
      description: o.description ?? p.description,
      variants: p.variants.map((v) => (o.stock && o.stock[v.id] !== undefined ? { ...v, stock: o.stock[v.id] } : v)),
    } as Product;
  });
  return includeHidden ? list : list.filter((p) => !p.hidden);
}

export function getProduct(slug: string) {
  return getProducts({ includeHidden: false }).find((p) => p.slug === slug);
}
export function getProductById(id: string) {
  return getProducts({ includeHidden: true }).find((p) => p.id === id);
}

export function inCategory(p: Product, c: CategoryId) {
  return p.category === c || (p.extraCategories ?? []).includes(c);
}

/** Seed reviews are invented samples for previewing the design: shown in development, and in production only with DEMO_REVIEWS=1. */
export const showDemoReviews = () => process.env.NODE_ENV !== 'production' || process.env.DEMO_REVIEWS === '1';
const isPublic = (r: Review) => !r.demo || showDemoReviews();

export function getReviews(productId?: string, status: Review['status'] = 'approved') {
  return db()
    .reviews.filter((r) => r.status === status && isPublic(r) && (!productId || r.productId === productId))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function ratingMap() {
  const m: Record<string, { sum: number; n: number }> = {};
  for (const r of db().reviews) {
    if (r.status !== 'approved' || !isPublic(r)) continue;
    (m[r.productId] ||= { sum: 0, n: 0 }).sum += r.rating;
    m[r.productId].n++;
  }
  const out: Record<string, { rating: number; count: number }> = {};
  for (const [k, v] of Object.entries(m)) out[k] = { rating: Math.round((v.sum / v.n) * 10) / 10, count: v.n };
  return out;
}

export function cards(products: Product[], locale: Locale): ProductCardData[] {
  const rm = ratingMap();
  return products.map((p) => cardFromProduct(p, locale, rm[p.id]));
}
export function catalogItems(products: Product[], locale: Locale): CatalogItem[] {
  const rm = ratingMap();
  return products.map((p) => catalogItemFromProduct(p, locale, rm[p.id]));
}

export function brandName(id: string) {
  return brandMap[id]?.name ?? id;
}

export function categoryCounts() {
  const counts: Partial<Record<CategoryId, number>> = {};
  for (const p of getProducts()) {
    counts[p.category] = (counts[p.category] ?? 0) + 1;
    for (const c of p.extraCategories ?? []) counts[c] = (counts[c] ?? 0) + 1;
  }
  return counts;
}

export function related(p: Product, n = 8) {
  const all = getProducts().filter((x) => x.id !== p.id);
  const score = (x: Product) =>
    (x.type === p.type ? 6 : 0) + (x.category === p.category ? 3 : 0) + (x.brand === p.brand ? 2 : 0) - Math.abs(x.price - p.price) / Math.max(1000, p.price) + x.popularity / 100;
  return all.sort((a, b) => score(b) - score(a)).slice(0, n);
}
