import type { Metadata } from 'next';
import Link from 'next/link';
import { getDict, fmt } from '@/lib/i18n';
import { href } from '@/lib/i18n/config';
import { search } from '@/lib/server/search';
import { latinKey } from '@/lib/catalog/search';
import { ProductCard } from '@/components/product/ProductCard';
import { Icon } from '@/components/ui/Icon';
import { CONTACTS } from '@/lib/contacts';
import type { Locale } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params, searchParams }: { params: Promise<{ locale: Locale }>; searchParams: Promise<{ q?: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const { q } = await searchParams;
  const d = getDict(locale);
  return { title: q ? `${d.search.title}: ${q.slice(0, 60)}` : d.search.title, robots: { index: false, follow: true } };
}

export default async function SearchPage({ params, searchParams }: { params: Promise<{ locale: Locale }>; searchParams: Promise<{ q?: string }> }) {
  const { locale } = await params;
  const q = ((await searchParams).q ?? '').trim().slice(0, 100);
  const d = getDict(locale);
  const r = q ? search(q, locale, 60) : { total: 0, items: [], categories: [] };
  // service pages that match the query (stringing, delivery, returns…)
  const pageIndex: { path: string; name: string; keys: string }[] = [
    { path: '/stringing', name: d.stringing.title, keys: 'перетяжка натяг струна stringing tension string' },
    { path: '/stringing/book', name: d.nav.stringingCta, keys: 'запис перетяжка book stringing' },
    { path: '/racket-finder', name: d.nav.finder, keys: 'підбір ракетка вибрати яку finder choose racket quiz' },
    { path: '/delivery', name: d.nav.delivery, keys: 'доставка оплата нова пошта укрпошта кур’єр delivery payment shipping' },
    { path: '/returns', name: d.nav.returns, keys: 'повернення обмін returns exchange refund' },
    { path: '/promotions', name: d.nav.promotions, keys: 'акції знижки промокод sale promo discount' },
    { path: '/clubs', name: d.nav.clubs, keys: 'клуб тренер школа coach club school' },
    { path: '/contacts', name: d.nav.contacts, keys: 'контакти адреса шоурум телефон contacts address showroom phone' },
    { path: '/faq', name: d.nav.faq, keys: 'питання відповіді faq questions help' },
    { path: '/catalog/gift', name: d.nav.gift, keys: 'сертифікат подарунок gift card certificate' },
  ];
  const qk = latinKey(q);
  const pages = qk.length > 2 ? pageIndex.filter((p) => latinKey(`${p.name} ${p.keys}`).split(' ').some((w) => w.startsWith(qk.slice(0, Math.max(3, qk.length - 1))) || qk.split(' ').some((t) => t.length > 2 && w.startsWith(t)))) : [];

  return (
    <div className="container-x pt-8 pb-24 lg:pt-12">
      <form action={href(locale, '/search')} method="get" role="search" className="max-w-3xl">
        <h1 className="eyebrow"><label htmlFor="sq">{d.search.title}</label></h1>
        <div className="mt-3 flex items-center gap-2 border-b-2 border-graphite pb-2">
          <Icon name="search" size={28} className="flex-none" />
          <input id="sq" name="q" defaultValue={q} placeholder={d.search.placeholder} className="h-14 min-w-0 flex-1 bg-transparent font-display text-[1.8rem] font-bold tracking-tight placeholder:text-graphite/35 focus:outline-none sm:text-[2.4rem]" autoComplete="off" enterKeyHint="search" />
          <button type="submit" className="btn btn-dark flex-none">{d.search.title}</button>
        </div>
      </form>

      {!q ? (
        <section className="mt-10">
          <h2 className="text-h3">{d.search.popular}</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {d.search.popularQueries.map((t) => <li key={t}><Link href={href(locale, `/search?q=${encodeURIComponent(t)}`)} className="chip">{t}</Link></li>)}
          </ul>
        </section>
      ) : (
        <>
          <p className="mt-6 text-[1.1rem] text-ink-soft" aria-live="polite">{d.search.results}: <b className="text-graphite tabular">{r.total}</b></p>
          {(r.categories.length > 0 || pages.length > 0) && (
            <div className="mt-6 flex flex-wrap gap-2">
              {r.categories.map((c) => <Link key={c.id} href={href(locale, `/catalog/${c.id}`)} className="chip"><Icon name="list" size={16} />{c.name}</Link>)}
              {pages.map((p) => <Link key={p.path} href={href(locale, p.path)} className="chip"><Icon name="arrowRight" size={16} />{p.name}</Link>)}
            </div>
          )}
          {r.items.length ? (
            <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
              {r.items.map((p, i) => <li key={p.id}><ProductCard p={p} priority={i < 4} /></li>)}
            </ul>
          ) : (
            <div className="mt-10 rounded-[1.1rem] bg-paper p-8 sm:p-12">
              <p className="text-h3">{fmt(d.search.noResults, { q })}</p>
              <p className="mt-3 max-w-xl text-[1.05rem] text-graphite/80">{d.search.noResultsHint}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href={CONTACTS.telegram} target="_blank" rel="noopener noreferrer" className="btn btn-primary"><Icon name="telegram" size={20} />{d.nav.telegram}</a>
                <Link href={href(locale, '/catalog')} className="btn btn-outline">{d.cart.toCatalog}</Link>
              </div>
              <ul className="mt-8 flex flex-wrap gap-2">
                {d.search.popularQueries.map((t) => <li key={t}><Link href={href(locale, `/search?q=${encodeURIComponent(t)}`)} className="chip">{t}</Link></li>)}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  );
}
