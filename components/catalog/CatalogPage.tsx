import Link from 'next/link';
import Image from 'next/image';
import { getDict, fmt } from '@/lib/i18n';
import { href, SITE_URL } from '@/lib/i18n/config';
import { categories, categoryMap } from '@/lib/data/categories';
import { catalogItems, getProducts, inCategory } from '@/lib/server/catalog';
import { CatalogView } from './CatalogView';
import { SeoText } from './SeoText';
import { Breadcrumbs } from '../ui/Breadcrumbs';
import type { CategoryId, Locale } from '@/lib/types';

export function CatalogPage({ locale, category }: { locale: Locale; category: CategoryId | 'all' }) {
  const d = getDict(locale);
  const products = getProducts().filter((p) => (category === 'all' ? true : inCategory(p, category)));
  const items = catalogItems(products, locale).sort((a, b) => Number(b.inStock) - Number(a.inStock) || b.f.popularity - a.f.popularity);
  const c = category === 'all' ? null : categoryMap[category];
  const title = c ? c.name[locale] : d.catalog.title;
  const crumbs = [
    { name: d.common.home, url: href(locale, '/') },
    { name: d.catalog.title, url: href(locale, '/catalog') },
    ...(c ? [{ name: c.name[locale], url: href(locale, `/catalog/${c.id}`) }] : []),
  ];
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: title,
    numberOfItems: items.length,
    itemListElement: items.slice(0, 30).map((it, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_URL}${href(locale, `/product/${it.slug}`)}`, name: `${it.brandName} ${it.name}` })),
  };

  return (
    <div className="container-x pt-6 pb-20 lg:pt-8">
      <Breadcrumbs items={crumbs} />
      <header className="relative mt-6 grid grid-cols-1 gap-6 lg:mt-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <h1 data-reveal-lines className="text-[clamp(2.6rem,1.6rem+4.4vw,6rem)] leading-[0.92] tracking-[-0.045em]">
            <span className="mask-line"><span>{title}</span></span>
          </h1>
          <p data-reveal className="mt-4 max-w-2xl text-[1.05rem] text-ink-soft sm:text-[1.15rem]">
            {c ? c.intro[locale] : d.home.categoriesLead}
          </p>
          <p data-reveal className="mt-3 text-[0.95rem] font-semibold">{fmt(d.catalog.products, { n: items.length })}</p>
        </div>
        {c && (
          <div className="relative hidden h-44 lg:col-span-5 lg:block" aria-hidden>
            <Image src={c.cover} alt="" fill sizes="35vw" priority className="parallax-rot object-contain object-right" />
          </div>
        )}
      </header>

      {category === 'all' ? (
        <nav className="scrollbar-none -mx-4 mt-8 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0" aria-label={d.nav.catalog}>
          {categories.map((x) => (
            <Link key={x.id} href={href(locale, `/catalog/${x.id}`)} className="chip flex-none">{x.name[locale]}</Link>
          ))}
        </nav>
      ) : c && c.types.length > 0 && category !== 'rackets' ? (
        <nav className="scrollbar-none -mx-4 mt-8 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0" aria-label={d.catalog.type}>
          {c.types.map((t) => (
            <Link key={t.id} href={href(locale, `/catalog/${c.id}?type=${t.id}`)} className="chip flex-none">{t.name[locale]}</Link>
          ))}
        </nav>
      ) : null}

      <div className="mt-8 lg:mt-10">
        <CatalogView items={items} category={category} />
      </div>

      {c && <SeoText title={`${title} — TOPSPIN`} text={c.seo[locale]} />}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </div>
  );
}
