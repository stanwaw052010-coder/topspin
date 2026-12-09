import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { getDict, money } from '@/lib/i18n';
import { href } from '@/lib/i18n/config';
import { alternates } from '@/lib/seo';
import { db } from '@/lib/server/db';
import { getBanners } from '@/lib/server/content';
import { cards, getProducts } from '@/lib/server/catalog';
import { PageHero } from '@/components/content/PageHero';
import { CopyCode } from '@/components/content/CopyCode';
import { ProductCard } from '@/components/product/ProductCard';
import { Icon } from '@/components/ui/Icon';
import { CASHBACK, COACH_DISCOUNT } from '@/lib/pricing';
import type { Locale } from '@/lib/types';

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const uk = locale === 'uk';
  return {
    title: uk ? 'Акції, знижки та промокоди' : 'Offers, sales and promo codes',
    description: uk ? 'Ракетки минулого сезону зі знижкою, промокоди, кешбек 3% і подарункові сертифікати.' : 'Last season’s rackets on sale, promo codes, 3% cashback and gift cards.',
    alternates: alternates(locale, '/promotions'),
  };
}

/** “−10% на перше замовлення” → “На перше замовлення”: the big number already shows the discount. */
const terms = (t: string) => {
  const r = t.replace(/^[−-]\s?[\d\s]+(%|₴|UAH)?\s*/u, '').trim();
  return r ? r[0].toUpperCase() + r.slice(1) : t;
};

const theme = { court: 'bg-court text-milk', clay: 'bg-clay text-milk', graphite: 'bg-graphite text-milk', ball: 'bg-ball text-graphite' } as const;

export default async function PromotionsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const d = getDict(locale);
  const uk = locale === 'uk';
  const banners = getBanners().filter((b) => b.href !== '/promotions');
  const today = new Date().toISOString().slice(0, 10);
  const codes = db().promoCodes.filter((c) => c.active && (!c.expiresAt || c.expiresAt >= today));
  const sale = cards(getProducts().filter((p) => p.oldPrice && p.oldPrice > p.price).sort((a, b) => b.popularity - a.popularity), locale);

  return (
    <>
      <PageHero
        crumbs={[{ name: d.common.home, url: href(locale, '/') }, { name: d.nav.promotions, url: href(locale, '/promotions') }]}
        tone="graphite"
        eyebrow={d.nav.promotions}
        title={uk ? 'Акції та вигідні пропозиції' : 'Offers & deals'}
        lead={uk ? `Знижки на ракетки минулого сезону, промокоди й кешбек ${Math.round(CASHBACK * 100)}% балами з кожної покупки.` : `Last season’s rackets on sale, promo codes and ${Math.round(CASHBACK * 100)}% cashback in points on every order.`}
      />

      {codes.length > 0 && (
        <section className="container-x py-16 lg:py-24" aria-labelledby="codes-title">
          <h2 id="codes-title" className="text-h1" data-reveal-lines>{uk ? 'Промокоди' : 'Promo codes'}</h2>
          <ul className="mt-10 grid grid-cols-1 gap-3 md:grid-cols-3">
            {codes.map((c, i) => (
              <li key={c.code} className={`relative flex flex-col overflow-hidden rounded-[1rem] p-6 sm:p-8 ${i === 0 ? 'bg-ball text-graphite' : 'bg-paper'}`} data-reveal style={{ ['--d' as string]: i * 80 }}>
                <span className="absolute top-1/2 -left-3 size-6 -translate-y-1/2 rounded-full bg-milk" aria-hidden />
                <span className="absolute top-1/2 -right-3 size-6 -translate-y-1/2 rounded-full bg-milk" aria-hidden />
                <p className="font-display text-[2.6rem] leading-none font-bold tracking-[-0.04em] tabular">{c.type === 'percent' ? `−${c.value}%` : `−${money(c.value, locale)}`}</p>
                <p className="mt-3 text-[1.1rem] font-semibold">{terms(c.description[locale])}</p>
                {c.expiresAt && <p className="mt-1 text-[1rem] opacity-80">{uk ? `Діє до ${c.expiresAt.split('-').reverse().join('.')}` : `Valid until ${c.expiresAt}`}</p>}
                <div className="mt-auto pt-8"><CopyCode code={c.code} /></div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {banners.length > 0 && (
        <section className="container-x space-y-4 pb-16 lg:pb-24" aria-label={uk ? 'Пропозиції' : 'Campaigns'}>
          {banners.map((b, i) => (
            <Link key={b.id} href={href(locale, b.href)} className={`group relative grid grid-cols-1 overflow-hidden rounded-[1.1rem] md:grid-cols-2 ${theme[b.theme]}`} data-reveal>
              <span className={`relative z-10 flex flex-col justify-center p-7 sm:p-12 ${i % 2 ? 'md:order-2' : ''}`}>
                <span className="eyebrow opacity-90">{b.kicker[locale]}</span>
                <span className="mt-3 block font-display text-[2.2rem] leading-[1.02] font-bold tracking-[-0.035em] sm:text-[3.2rem]">{b.title[locale]}</span>
                <span className="mt-4 block max-w-md text-[1.1rem] opacity-85">{b.text[locale]}</span>
                <span className="mt-8 inline-flex items-center gap-2 font-semibold"><span className="link-u">{b.cta[locale]}</span><Icon name="arrowRight" size={20} className="transition-transform duration-500 group-hover:translate-x-1" /></span>
              </span>
              <span className="relative min-h-[16rem] sm:min-h-[22rem]">
                <span className="strings-bg absolute inset-0 opacity-30" aria-hidden />
                <Image src={b.image} alt="" fill sizes="(min-width:768px) 50vw, 100vw" className="object-contain p-[8%] transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-[1.05] group-hover:-rotate-2" />
              </span>
            </Link>
          ))}
        </section>
      )}

      <section className="container-x pb-20 lg:pb-28" aria-labelledby="sale-title">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="sale-title" className="text-h1" data-reveal-lines>{uk ? 'Зі знижкою' : 'On sale'}</h2>
          <Link href={href(locale, '/catalog?sale=1')} className="link-u font-semibold">{d.catalog.allProducts} →</Link>
        </div>
        {sale.length ? (
          <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
            {sale.map((p) => <li key={p.id}><ProductCard p={p} /></li>)}
          </ul>
        ) : (
          <p className="mt-8 text-[1.1rem] text-ink-soft">{uk ? 'Зараз знижок немає — підпишіться на розсилку внизу сторінки, щоб не пропустити наступні.' : 'No sales right now — subscribe at the bottom of the page so you don’t miss the next one.'}</p>
        )}
      </section>

      <section className="container-x pb-20 lg:pb-28">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-[1rem] bg-court-50 p-7 sm:p-10">
            <Icon name="percent" size={28} className="text-court" />
            <h2 className="mt-5 text-h2">{uk ? `Кешбек ${Math.round(CASHBACK * 100)}%` : `${Math.round(CASHBACK * 100)}% cashback`}</h2>
            <p className="mt-3 text-[1.08rem] text-graphite/80">{d.account.balanceHint}</p>
            <Link href={href(locale, '/account')} className="btn btn-dark mt-6">{d.account.title}</Link>
          </div>
          <div className="rounded-[1rem] bg-paper p-7 sm:p-10">
            <Icon name="medal" size={28} className="text-court" />
            <h2 className="mt-5 text-h2">{uk ? `−${Math.round(COACH_DISCOUNT * 100)}% для тренерів` : `−${Math.round(COACH_DISCOUNT * 100)}% for coaches`}</h2>
            <p className="mt-3 text-[1.08rem] text-graphite/80">{uk ? 'Тренерські ціни на весь каталог, пріоритетна перетяжка й рахунки для клубів.' : 'Coach prices across the catalogue, priority stringing and invoices for clubs.'}</p>
            <Link href={href(locale, '/clubs')} className="btn btn-outline mt-6">{d.nav.clubs}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
