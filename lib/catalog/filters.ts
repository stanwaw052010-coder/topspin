import type { CategoryId, Locale } from '../types';
import type { Dict } from '../i18n';
import type { CatalogItem } from './cards';
import { brandMap } from '../data/brands';
import { categoryMap } from '../data/categories';

/* ------------------------------------------------------------------ */
/* Facets — every facet maps an item to 0..n value keys.               */
/* Selected values inside one facet are OR-ed, facets are AND-ed.      */
/* ------------------------------------------------------------------ */
export interface FacetDef {
  key: string;
  label: (d: Dict) => string;
  get: (it: CatalogItem) => string[];
  valueLabel: (v: string, d: Dict, locale: Locale) => string;
  order?: string[];
  kind?: 'chips' | 'list' | 'grid';
}

const val = (d: Dict, v: string) => (d.product.values as Record<string, string>)[v] ?? v;
const rng = (d: Dict, v: string) => (d.catalog.ranges as Record<string, string>)[v] ?? v;

const accTypes = ['overgrip', 'dampener', 'wristband'];

export function matchesType(it: CatalogItem, typeId: string): boolean {
  if (typeId === 'test') return !!it.testDrive;
  if (typeId === 'other') return !accTypes.includes(it.type);
  if (typeId === 'hard' || typeId === 'clay' || typeId === 'allcourt') return it.f.surface === typeId;
  if (typeId === 'apparel') return it.category === 'apparel';
  if (typeId === 'shoes') return it.type === 'shoes';
  return it.type === typeId;
}

const facetLib = {
  type: (category: CategoryId): FacetDef => ({
    key: 'type',
    label: (d) => d.catalog.type,
    get: (it) => categoryMap[category].types.filter((t) => matchesType(it, t.id)).map((t) => t.id),
    valueLabel: (v, _d, l) => categoryMap[category].types.find((t) => t.id === v)?.name[l] ?? v,
    order: categoryMap[category].types.map((t) => t.id),
    kind: 'chips',
  }),
  category: {
    key: 'category',
    label: (d: Dict) => d.catalog.type,
    get: (it: CatalogItem) => [it.category],
    valueLabel: (v: string, _d: Dict, l: Locale) => categoryMap[v as CategoryId]?.name[l] ?? v,
    order: ['rackets', 'strings', 'balls', 'shoes', 'apparel', 'bags', 'accessories', 'padel', 'kids', 'gift'],
    kind: 'list',
  } as FacetDef,
  level: {
    key: 'level',
    label: (d: Dict) => d.catalog.forWhom,
    get: (it: CatalogItem) => it.levels ?? [],
    valueLabel: (v: string, d: Dict) => (d.levels as Record<string, string>)[v] ?? v,
    order: ['beginner', 'amateur', 'advanced', 'kid'],
    kind: 'chips',
  } as FacetDef,
  brand: {
    key: 'brand',
    label: (d: Dict) => d.catalog.brand,
    get: (it: CatalogItem) => [it.brand],
    valueLabel: (v: string) => brandMap[v]?.name ?? v,
    kind: 'list',
  } as FacetDef,
  weight: {
    key: 'weight',
    label: (d: Dict) => d.catalog.facets.weight,
    get: (it: CatalogItem) => (it.f.weight === undefined ? [] : [it.f.weight < 285 ? 'light' : it.f.weight <= 300 ? 'mid' : 'heavy']),
    valueLabel: (v: string, d: Dict) => rng(d, v),
    order: ['light', 'mid', 'heavy'],
    kind: 'chips',
  } as FacetDef,
  head: {
    key: 'head',
    label: (d: Dict) => d.catalog.facets.head,
    get: (it: CatalogItem) => (it.f.head === undefined ? [] : [it.f.head <= 98 ? 'mid95' : it.f.head <= 101 ? 'std100' : 'over']),
    valueLabel: (v: string, d: Dict) => rng(d, v),
    order: ['mid95', 'std100', 'over'],
    kind: 'chips',
  } as FacetDef,
  balance: {
    key: 'balance',
    label: (d: Dict) => d.catalog.facets.balance,
    get: (it: CatalogItem) => (it.f.balance === undefined ? [] : [it.f.balance < 33.5 ? 'hl' : it.f.balance <= 34.5 ? 'even' : 'hh']),
    valueLabel: (v: string, d: Dict) => rng(d, v),
    order: ['hl', 'even', 'hh'],
    kind: 'chips',
  } as FacetDef,
  pattern: {
    key: 'pattern',
    label: (d: Dict) => d.catalog.facets.pattern,
    get: (it: CatalogItem) => (it.f.pattern ? [it.f.pattern] : []),
    valueLabel: (v: string) => v.replace('x', '×'),
    kind: 'chips',
  } as FacetDef,
  ra: {
    key: 'ra',
    label: (d: Dict) => d.catalog.facets.stiffness,
    get: (it: CatalogItem) => (it.f.ra === undefined ? [] : [it.f.ra <= 63 ? 'soft' : it.f.ra <= 68 ? 'medium' : 'stiff']),
    valueLabel: (v: string, d: Dict) => rng(d, v),
    order: ['soft', 'medium', 'stiff'],
    kind: 'chips',
  } as FacetDef,
  grip: {
    key: 'grip',
    label: (d: Dict) => d.catalog.facets.grip,
    get: (it: CatalogItem) => it.f.grips,
    valueLabel: (v: string) => v,
    order: ['L0', 'L1', 'L2', 'L3', 'L4'],
    kind: 'chips',
  } as FacetDef,
  material: {
    key: 'material',
    label: (d: Dict) => d.catalog.facets.material,
    get: (it: CatalogItem) => (it.f.material ? [it.f.material] : []),
    valueLabel: (v: string, d: Dict) => val(d, v),
    order: ['poly', 'multi', 'synthetic', 'gut'],
    kind: 'chips',
  } as FacetDef,
  gauge: {
    key: 'gauge',
    label: (d: Dict) => d.catalog.facets.gauge,
    get: (it: CatalogItem) => (it.f.gauge ? [it.f.gauge.toFixed(2)] : []),
    valueLabel: (v: string) => `${v} mm`,
    kind: 'chips',
  } as FacetDef,
  format: {
    key: 'format',
    label: (d: Dict) => d.catalog.facets.stringLength,
    get: (it: CatalogItem) => (it.f.stringLength ? [it.f.stringLength > 100 ? 'reel' : 'set'] : []),
    valueLabel: (v: string, d: Dict) => rng(d, v),
    order: ['set', 'reel'],
    kind: 'chips',
  } as FacetDef,
  surface: {
    key: 'surface',
    label: (d: Dict) => d.catalog.facets.surface,
    get: (it: CatalogItem) => (it.f.surface ? [it.f.surface] : []),
    valueLabel: (v: string, d: Dict) => val(d, v),
    order: ['hard', 'clay', 'allcourt', 'padel'],
    kind: 'chips',
  } as FacetDef,
  gender: {
    key: 'gender',
    label: (d: Dict) => d.catalog.facets.gender,
    get: (it: CatalogItem) => (it.f.gender ? [it.f.gender] : []),
    valueLabel: (v: string, d: Dict) => val(d, v),
    order: ['men', 'women', 'unisex', 'kids'],
    kind: 'chips',
  } as FacetDef,
  size: {
    key: 'size',
    label: (d: Dict) => d.catalog.facets.size,
    get: (it: CatalogItem) => it.f.sizes,
    valueLabel: (v: string) => v,
    order: ['XS', 'S', 'M', 'L', 'XL', 'XXL', ...Array.from({ length: 25 }, (_, i) => String(30 + i / 2).replace('.0', ''))],
    kind: 'grid',
  } as FacetDef,
  shape: {
    key: 'shape',
    label: (d: Dict) => d.catalog.facets.shape,
    get: (it: CatalogItem) => (it.f.shape ? [it.f.shape] : []),
    valueLabel: (v: string, d: Dict) => val(d, v),
    order: ['round', 'teardrop', 'diamond'],
    kind: 'chips',
  } as FacetDef,
  ages: {
    key: 'ages',
    label: (d: Dict) => d.catalog.facets.ages,
    get: (it: CatalogItem) => {
      if (!it.f.ages) return [];
      const [a, b] = it.f.ages;
      return ageBuckets.filter(([, lo, hi]) => a <= hi && b >= lo).map(([k]) => k);
    },
    valueLabel: (v: string, d: Dict) => `${ageBuckets.find(([k]) => k === v)?.[3] ?? v} ${d.product.values.years}`,
    order: ['a4', 'a6', 'a8', 'a10', 'a12'],
    kind: 'chips',
  } as FacetDef,
  stage: {
    key: 'stage',
    label: (d: Dict) => d.catalog.facets.stage,
    get: (it: CatalogItem) => (it.f.stage ? [it.f.stage] : []),
    valueLabel: (v: string, d: Dict) => val(d, v),
    order: ['red', 'orange', 'green'],
    kind: 'chips',
  } as FacetDef,
  capacity: {
    key: 'capacity',
    label: (d: Dict) => d.catalog.facets.capacity,
    get: (it: CatalogItem) => (it.f.capacity ? [String(it.f.capacity)] : []),
    valueLabel: (v: string, d: Dict) => `${v} ${d.product.values.rackets}`,
    kind: 'chips',
  } as FacetDef,
};

/** [key, minAge, maxAge, label] */
export const ageBuckets: [string, number, number, string][] = [
  ['a4', 4, 5, '4–5'],
  ['a6', 6, 7, '6–7'],
  ['a8', 8, 9, '8–9'],
  ['a10', 10, 11, '10–11'],
  ['a12', 12, 14, '12+'],
];

export function facetsFor(category: CategoryId | 'all'): FacetDef[] {
  const f = facetLib;
  switch (category) {
    case 'rackets':
      return [f.type('rackets'), f.level, f.brand, f.weight, f.head, f.balance, f.grip, f.pattern, f.ra];
    case 'kids':
      return [f.ages, f.type('kids'), f.brand, f.stage, f.size];
    case 'strings':
      return [f.material, f.format, f.gauge, f.brand];
    case 'balls':
      return [f.type('balls'), f.surface, f.brand, f.stage];
    case 'shoes':
      return [f.surface, f.gender, f.size, f.brand];
    case 'apparel':
      return [f.type('apparel'), f.gender, f.size, f.brand];
    case 'bags':
      return [f.type('bags'), f.capacity, f.brand];
    case 'accessories':
      return [f.type('accessories'), f.brand];
    case 'padel':
      return [f.type('padel'), f.level, f.shape, f.brand];
    case 'gift':
      return [];
    default:
      return [f.category, f.brand, f.level];
  }
}

/* ------------------------------------------------------------------ */
/* State <-> URL                                                       */
/* ------------------------------------------------------------------ */
export type SortKey = 'popular' | 'new' | 'price-asc' | 'price-desc' | 'rating' | 'discount';
export const sortKeys: SortKey[] = ['popular', 'new', 'price-asc', 'price-desc', 'rating', 'discount'];
export const flagKeys = ['stock', 'showroom', 'new', 'sale', 'test'] as const;
export type FlagKey = (typeof flagKeys)[number];

export interface FilterState {
  facets: Record<string, string[]>;
  flags: Partial<Record<FlagKey, boolean>>;
  price?: [number, number];
  sort: SortKey;
}

export const emptyState = (): FilterState => ({ facets: {}, flags: {}, sort: 'popular' });

export function parseState(params: URLSearchParams, facetDefs: FacetDef[]): FilterState {
  const s = emptyState();
  for (const fd of facetDefs) {
    const raw = params.get(fd.key);
    if (raw) s.facets[fd.key] = raw.split(',').filter(Boolean);
  }
  for (const k of flagKeys) if (params.get(k) === '1') s.flags[k] = true;
  const pr = params.get('price');
  if (pr) {
    const [a, b] = pr.split('-').map(Number);
    if (!Number.isNaN(a) && !Number.isNaN(b)) s.price = [a, b];
  }
  const sort = params.get('sort') as SortKey | null;
  if (sort && sortKeys.includes(sort)) s.sort = sort;
  return s;
}

export function serializeState(s: FilterState): string {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(s.facets)) if (v.length) p.set(k, v.join(','));
  for (const k of flagKeys) if (s.flags[k]) p.set(k, '1');
  if (s.price) p.set('price', `${s.price[0]}-${s.price[1]}`);
  if (s.sort !== 'popular') p.set('sort', s.sort);
  const str = p.toString();
  return str ? `?${str.replace(/%2C/g, ',')}` : '';
}

export function activeCount(s: FilterState) {
  return Object.values(s.facets).reduce((a, v) => a + v.length, 0) + Object.values(s.flags).filter(Boolean).length + (s.price ? 1 : 0);
}

/* ------------------------------------------------------------------ */
/* Apply                                                               */
/* ------------------------------------------------------------------ */
export const effPrice = (it: CatalogItem) => it.minPrice ?? it.price;

function passFlags(it: CatalogItem, flags: FilterState['flags']) {
  if (flags.stock && !it.inStock) return false;
  if (flags.showroom && !it.inShowroom) return false;
  if (flags.new && !it.isNew) return false;
  if (flags.sale && !it.oldPrice) return false;
  if (flags.test && !it.testDrive) return false;
  return true;
}

function passFacets(it: CatalogItem, s: FilterState, defs: FacetDef[], skip?: string) {
  for (const fd of defs) {
    if (fd.key === skip) continue;
    const sel = s.facets[fd.key];
    if (!sel?.length) continue;
    const vals = fd.get(it);
    if (!sel.some((v) => vals.includes(v))) return false;
  }
  return true;
}

function passPrice(it: CatalogItem, price?: [number, number]) {
  if (!price) return true;
  const p = effPrice(it);
  return p >= price[0] && p <= price[1];
}

export function applyFilters(items: CatalogItem[], s: FilterState, defs: FacetDef[]) {
  return items.filter((it) => passFlags(it, s.flags) && passPrice(it, s.price) && passFacets(it, s, defs));
}

export function sortItems(items: CatalogItem[], sort: SortKey) {
  const arr = [...items];
  const stockRank = (it: CatalogItem) => (it.inStock ? 0 : 1);
  switch (sort) {
    case 'new':
      return arr.sort((a, b) => stockRank(a) - stockRank(b) || Number(!!b.isNew) - Number(!!a.isNew) || b.f.createdAt.localeCompare(a.f.createdAt));
    case 'price-asc':
      return arr.sort((a, b) => effPrice(a) - effPrice(b));
    case 'price-desc':
      return arr.sort((a, b) => effPrice(b) - effPrice(a));
    case 'rating':
      return arr.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    case 'discount':
      return arr.sort((a, b) => (b.oldPrice ? 1 - b.price / b.oldPrice : 0) - (a.oldPrice ? 1 - a.price / a.oldPrice : 0));
    default:
      return arr.sort((a, b) => stockRank(a) - stockRank(b) || b.f.popularity - a.f.popularity);
  }
}

/** Value list with counts (counts respect every other active filter). */
export function facetOptions(items: CatalogItem[], s: FilterState, fd: FacetDef, defs: FacetDef[]) {
  const counts = new Map<string, number>();
  const all = new Set<string>();
  for (const it of items) {
    const vals = fd.get(it);
    vals.forEach((v) => all.add(v));
    if (!passFlags(it, s.flags) || !passPrice(it, s.price) || !passFacets(it, s, defs, fd.key)) continue;
    for (const v of vals) counts.set(v, (counts.get(v) ?? 0) + 1);
  }
  let values = [...all];
  if (fd.order) values.sort((a, b) => idx(fd.order!, a) - idx(fd.order!, b) || a.localeCompare(b, undefined, { numeric: true }));
  else values.sort((a, b) => (counts.get(b) ?? 0) - (counts.get(a) ?? 0) || a.localeCompare(b, undefined, { numeric: true }));
  return values.map((v) => ({ value: v, count: counts.get(v) ?? 0 }));
}
const idx = (arr: string[], v: string) => {
  const i = arr.indexOf(v);
  return i === -1 ? 999 : i;
};

export function priceBounds(items: CatalogItem[]): [number, number] {
  if (!items.length) return [0, 0];
  let lo = Infinity, hi = 0;
  for (const it of items) {
    const p = effPrice(it);
    lo = Math.min(lo, p);
    hi = Math.max(hi, p);
  }
  return [Math.floor(lo / 100) * 100, Math.ceil(hi / 100) * 100];
}
