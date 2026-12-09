import type { Metadata } from 'next';
import { getDict } from '@/lib/i18n';
import { href } from '@/lib/i18n/config';
import { getProducts } from '@/lib/server/catalog';
import { brandMap } from '@/lib/data/brands';
import { nextSlotLabel } from '@/lib/server/format';
import { alternates } from '@/lib/seo';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Icon } from '@/components/ui/Icon';
import { BookingView, type BookString } from '@/components/stringing/BookingView';
import type { Locale } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const d = getDict(locale);
  return { title: d.nav.stringingCta, description: d.stringing.lead, alternates: alternates(locale, '/stringing/book') };
}

export default async function BookPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const d = getDict(locale);
  const all = getProducts();
  const strings: BookString[] = all
    .filter((p) => p.type === 'string-set' && !p.hidden)
    .sort((a, b) => b.popularity - a.popularity)
    .map((p) => ({
      id: p.id,
      slug: p.slug,
      name: `${brandMap[p.brand]?.name ?? ''} ${p.name}`.trim(),
      material: String(p.specs.material ?? ''),
      gauge: p.specs.gauge ? Number(p.specs.gauge) : undefined,
      price: p.price,
      inStock: p.variants.some((v) => v.stock > 0),
      popular: !!p.isHit,
    }));
  const rackets = all.filter((p) => p.type === 'tennis-racket' || p.type === 'junior-racket').map((p) => `${brandMap[p.brand]?.name ?? ''} ${p.name}`.trim());
  const next = nextSlotLabel(locale);
  return (
    <div className="container-x pt-6 pb-24 lg:pt-8">
      <Breadcrumbs items={[{ name: d.common.home, url: href(locale, '/') }, { name: d.stringing.title, url: href(locale, '/stringing') }, { name: d.nav.stringingCta, url: href(locale, '/stringing/book') }]} />
      <div className="mt-8 flex flex-wrap items-end justify-between gap-6 lg:mt-10">
        <h1 className="text-h1">{d.nav.stringingCta}</h1>
        {next && <p className="flex items-center gap-2 rounded-full bg-court-50 px-4 py-2 font-semibold text-court"><Icon name="calendar" size={18} />{d.stringing.nextSlot}: {next}</p>}
      </div>
      <div className="mt-8 lg:mt-12"><BookingView strings={strings} rackets={rackets} /></div>
    </div>
  );
}
