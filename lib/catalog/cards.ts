import { brandMap } from '../data/brands';
import { getDict } from '../i18n';
import type { Locale, Product, ProductCardData, Variant } from '../types';

export function productName(p: Pick<Product, 'name' | 'nameL10n'>, locale: Locale) {
  return p.nameL10n ? p.nameL10n[locale] : p.name;
}

export function variantKind(p: Product): ProductCardData['variantKind'] {
  if (p.type === 'gift-card') return 'denomination';
  const v = p.variants[0];
  if (!v || p.variants.length < 2) return v?.grip ? 'grip' : undefined;
  if (v.grip) return 'grip';
  if (v.size) return 'size';
  if (v.color) return 'color';
  return undefined;
}

export function variantLabel(v: Variant, p: Product, locale: Locale) {
  if (p.type === 'gift-card' && v.size) return `${Number(v.size).toLocaleString(locale === 'uk' ? 'uk-UA' : 'en-US').replace(/,/g, locale === 'uk' ? ' ' : ',')} ₴`;
  if (v.grip) return v.grip;
  if (v.size) return v.size;
  if (v.color) return p.colors?.find((c) => c.id === v.color)?.name[locale] ?? v.color;
  return '';
}

export function keySpecs(p: Product, locale: Locale): string[] {
  const d = getDict(locale);
  const s = p.specs;
  const val = d.product.values as Record<string, string>;
  switch (p.type) {
    case 'tennis-racket':
      return [`${s.weight} ${locale === 'uk' ? 'г' : 'g'}`, `${s.head} in²`, String(s.pattern).replace('x', '×')];
    case 'junior-racket':
      return [`${Math.round(Number(s.length) / 2.54)}"`, p.ages ? `${p.ages[0]}–${p.ages[1]} ${val.years}` : '', `${s.weight} ${locale === 'uk' ? 'г' : 'g'}`].filter(Boolean);
    case 'padel-racket':
      return [val[String(s.shape)] ?? String(s.shape), String(s.weight)];
    case 'string-set':
    case 'string-reel':
      return [val[String(s.material)] ?? String(s.material), `${Number(s.gauge).toFixed(2)} mm`, `${s.stringLength} m`];
    case 'balls':
    case 'padel-balls':
    case 'stage-balls':
      return [`${s.count} ${d.common.pcs}`, s.stage ? (val[String(s.stage)] ?? '') : (val[String(s.ballSurface)] ?? '')].filter(Boolean);
    case 'shoes':
      return [val[String(s.surface)] ?? '', val[String(s.gender)] ?? ''].filter(Boolean);
    case 'racket-bag':
    case 'backpack':
      return [`${s.capacity} ${val.rackets}`];
    default:
      return p.gender ? [val[p.gender] ?? ''] : [];
  }
}

export function cardFromProduct(p: Product, locale: Locale, r?: { rating: number; count: number }): ProductCardData {
  const prices = p.variants.map((v) => v.price ?? p.price);
  const minPrice = Math.min(...prices);
  return {
    id: p.id,
    slug: p.slug,
    name: productName(p, locale),
    brand: p.brand,
    brandName: brandMap[p.brand]?.name ?? p.brand,
    category: p.category,
    type: p.type,
    price: p.price,
    oldPrice: p.oldPrice,
    minPrice: minPrice !== p.price ? minPrice : undefined,
    images: p.images.slice(0, 2),
    isNew: p.isNew,
    isHit: p.isHit,
    testDrive: p.testDrive,
    rating: r?.rating ?? 0,
    reviews: r?.count ?? 0,
    inStock: p.variants.some((v) => v.stock > 0),
    inShowroom: p.variants.some((v) => v.showroom && v.stock > 0),
    tagline: p.tagline[locale],
    keySpecs: keySpecs(p, locale),
    variants: p.variants.map((v) => ({ id: v.id, label: variantLabel(v, p, locale), stock: v.stock, price: v.price })),
    variantKind: variantKind(p),
    levels: p.levels,
  };
}

/** Card + flat filter fields for client-side faceting */
export interface CatalogItem extends ProductCardData {
  f: {
    extra: string[];
    weight?: number;
    head?: number;
    balance?: number;
    pattern?: string;
    ra?: number;
    material?: string;
    gauge?: number;
    stringLength?: number;
    surface?: string;
    gender?: string;
    shape?: string;
    capacity?: number;
    stage?: string;
    ages?: [number, number];
    grips: string[];
    sizes: string[];
    popularity: number;
    createdAt: string;
  };
}

export function catalogItemFromProduct(p: Product, locale: Locale, r?: { rating: number; count: number }): CatalogItem {
  const s = p.specs;
  const num = (k: string) => (s[k] !== undefined && !Number.isNaN(Number(s[k])) ? Number(s[k]) : undefined);
  return {
    ...cardFromProduct(p, locale, r),
    f: {
      extra: p.extraCategories ?? [],
      weight: p.type === 'tennis-racket' ? num('weight') : undefined,
      head: p.type === 'tennis-racket' ? num('head') : undefined,
      balance: p.type === 'tennis-racket' ? num('balance') : undefined,
      pattern: p.type === 'tennis-racket' ? String(s.pattern) : undefined,
      ra: p.type === 'tennis-racket' ? num('stiffness') : undefined,
      material: s.material as string | undefined,
      gauge: num('gauge'),
      stringLength: num('stringLength'),
      surface: (p.surface ?? (s.surface as string | undefined)) || undefined,
      gender: p.gender,
      shape: s.shape as string | undefined,
      capacity: num('capacity'),
      stage: s.stage as string | undefined,
      ages: p.ages,
      grips: p.variants.filter((v) => v.grip).map((v) => v.grip!) ,
      sizes: p.type === 'gift-card' ? [] : p.variants.filter((v) => v.size).map((v) => v.size!),
      popularity: p.popularity,
      createdAt: p.createdAt,
    },
  };
}
