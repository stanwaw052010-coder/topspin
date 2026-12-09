import 'server-only';
import { categoryMap, navCategories } from '../data/categories';
import { brandMap } from '../data/brands';
import { getDict } from '../i18n';
import { getProducts, inCategory } from './catalog';
import { productName } from '../catalog/cards';
import type { Locale } from '../types';
import type { MenuCat } from '@/components/layout/Header';

const icons = { rackets: 'racket', strings: 'strings', balls: 'ball', shoes: 'shoe', apparel: 'shirt', bags: 'backpack', accessories: 'grip', padel: 'padel', kids: 'kids' } as const;

export function buildMenu(locale: Locale): MenuCat[] {
  const d = getDict(locale);
  const all = getProducts();
  return navCategories.map((id) => {
    const c = categoryMap[id];
    const items = all.filter((p) => inCategory(p, id));
    const brandCount: Record<string, number> = {};
    items.forEach((p) => (brandCount[p.brand] = (brandCount[p.brand] ?? 0) + 1));
    const brands = Object.entries(brandCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7)
      .map(([b]) => ({ label: brandMap[b]?.name ?? b, href: `/catalog/${id}?brand=${b}` }));
    const feat = [...items].filter((p) => p.variants.some((v) => v.stock > 0)).sort((a, b) => b.popularity - a.popularity)[0];
    return {
      id,
      name: c.name[locale],
      href: `/catalog/${id}`,
      count: items.length,
      icon: icons[id as keyof typeof icons],
      short: c.short[locale],
      types: c.types.map((t) => ({ label: t.name[locale], href: t.id === 'test' ? `/catalog/${id}?test=1` : `/catalog/${id}?type=${t.id}` })),
      levels:
        id === 'rackets'
          ? (['beginner', 'amateur', 'advanced'] as const).map((l) => ({ label: d.levels[l], hint: d.levelsHint[l], href: `/catalog/rackets?level=${l}` })).concat([{ label: d.levels.kid, hint: d.levelsHint.kid, href: '/catalog/kids' }])
          : undefined,
      brands,
      feature: feat
        ? { name: productName(feat, locale), brand: brandMap[feat.brand]?.name ?? feat.brand, price: feat.price, image: feat.images[0], href: `/product/${feat.slug}`, tagline: feat.tagline[locale] }
        : undefined,
    };
  });
}
