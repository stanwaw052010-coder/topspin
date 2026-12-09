import type { Metadata } from 'next';
import { getDict } from '@/lib/i18n';
import { href } from '@/lib/i18n/config';
import { cards, getProducts } from '@/lib/server/catalog';
import { variantLabel } from '@/lib/catalog/cards';
import { alternates } from '@/lib/seo';
import { stringSlugs, type FinderRacket, type StringKey } from '@/lib/finder';
import { FinderView, type FinderString } from '@/components/finder/FinderView';
import type { Locale } from '@/lib/types';

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const d = getDict(locale);
  return { title: d.finder.title, description: d.finder.lead, alternates: alternates(locale, '/racket-finder') };
}

export default async function FinderPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const d = getDict(locale);
  const all = getProducts();
  const rackets = all.filter((p) => p.type === 'tennis-racket' || p.type === 'junior-racket');
  const cardList = cards(rackets, locale);
  const items: FinderRacket[] = rackets.map((p, i) => {
    const inStock = p.variants.filter((v) => v.stock > 0);
    const v = inStock.find((x) => x.grip === 'L2') ?? inStock[0] ?? p.variants[0];
    return {
      card: cardList[i],
      kind: p.type === 'junior-racket' ? 'junior' : 'adult',
      head: Number(p.specs.head),
      weight: Number(p.specs.weight),
      ra: Number(p.specs.stiffness),
      balance: Number(p.specs.balance),
      inches: p.type === 'junior-racket' ? Math.round(Number(p.specs.length) / 2.54) : undefined,
      ages: p.ages,
      play: p.play,
      levels: p.levels ?? [],
      variantId: v.id,
      variantLabel: variantLabel(v, p, locale),
      maxQty: v.stock,
    };
  });
  const strings = {} as Record<StringKey, FinderString | null>;
  for (const [k, slug] of Object.entries(stringSlugs) as [StringKey, string | null][]) {
    const s = slug ? all.find((p) => p.slug === slug) : undefined;
    const c = s ? cards([s], locale)[0] : undefined;
    strings[k] = c ? { id: c.id, name: `${c.brandName} ${c.name}`, price: c.price, slug: c.slug } : null;
  }
  return (
    <FinderView
      items={items}
      strings={strings}
      breadcrumbs={[{ name: d.common.home, url: href(locale, '/') }, { name: d.finder.title, url: href(locale, '/racket-finder') }]}
    />
  );
}
