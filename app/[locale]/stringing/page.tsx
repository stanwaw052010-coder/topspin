import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { getDict } from '@/lib/i18n';
import { href } from '@/lib/i18n/config';
import { cards, getProducts } from '@/lib/server/catalog';
import { nextSlotLabel } from '@/lib/server/format';
import { alternates } from '@/lib/seo';
import { faq } from '@/lib/content/faq';
import { CONTACTS } from '@/lib/contacts';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Icon } from '@/components/ui/Icon';
import { FaqList } from '@/components/content/Faq';
import { TensionGuide } from '@/components/stringing/TensionGuide';
import { Rail } from '@/components/product/Extras';
import { STRINGING_EXPRESS, STRINGING_LABOR } from '@/lib/pricing';
import type { Locale } from '@/lib/types';

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const d = getDict(locale);
  return {
    title: locale === 'uk' ? 'Перетяжка тенісних ракеток у Києві за 24 години' : 'Tennis racket stringing in Kyiv in 24 hours',
    description: d.stringing.lead,
    alternates: alternates(locale, '/stringing'),
  };
}

export default async function StringingPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const d = getDict(locale);
  const s = d.stringing;
  const uk = locale === 'uk';
  const next = nextSlotLabel(locale);
  const strings = cards(getProducts().filter((p) => p.type === 'string-set').sort((a, b) => b.popularity - a.popularity).slice(0, 10), locale);
  const kpis = [
    { v: '24', u: uk ? 'год' : 'h', l: uk ? 'стандартний термін' : 'standard turnaround' },
    { v: '3', u: uk ? 'год' : 'h', l: uk ? 'експрес-перетяжка' : 'express job' },
    { v: '3', u: '', l: uk ? 'професійні верстати' : 'pro stringing machines' },
    { v: '±0,1', u: uk ? 'кг' : 'kg', l: uk ? 'точність натягу' : 'tension accuracy' },
  ];
  const prices = [
    { t: uk ? 'Перетяжка — робота' : 'Stringing — labour', v: `${STRINGING_LABOR} ₴`, n: uk ? 'за ракетку, плюс вартість струни' : 'per racket, plus the string' },
    { t: uk ? 'Експрес за 3 години' : 'Express in 3 hours', v: `+${STRINGING_EXPRESS} ₴`, n: uk ? 'при записі на час у шоурумі' : 'with a showroom time slot' },
    { t: uk ? 'З новою ракеткою' : 'With a new racket', v: '0 ₴', n: uk ? 'перша перетяжка — безкоштовно' : 'first job is free' },
    { t: uk ? 'Ваша струна' : 'Your own string', v: `${STRINGING_LABOR} ₴`, n: uk ? 'лише робота' : 'labour only' },
    { t: uk ? 'Тренерам і клубам' : 'Coaches & clubs', v: '−10%', n: uk ? 'та пріоритет у черзі' : 'plus priority in the queue' },
  ];
  const service = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    serviceType: uk ? 'Перетяжка тенісних ракеток' : 'Tennis racket stringing',
    provider: { '@type': 'SportingGoodsStore', name: 'TOPSPIN', telephone: CONTACTS.phone, address: { '@type': 'PostalAddress', streetAddress: uk ? 'вул. Антоновича, 48' : '48 Antonovycha St', addressLocality: uk ? 'Київ' : 'Kyiv', addressCountry: 'UA' } },
    areaServed: 'UA',
    offers: { '@type': 'Offer', price: STRINGING_LABOR, priceCurrency: 'UAH' },
  };

  return (
    <>
      {/* hero */}
      <section className="relative overflow-hidden bg-court text-milk" aria-labelledby="str-h1">
        <div className="absolute inset-y-0 right-0 hidden w-[52%] overflow-hidden lg:block">
          <Image src="/img/art/stringbed.webp" alt={uk ? 'Струнне ложе ракетки крупним планом' : 'Close-up of a racket string bed'} fill priority sizes="52vw" className="parallax-y-slow scale-110 object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-court via-court/30 to-transparent" aria-hidden />
        </div>
        <div className="container-x relative pt-6 pb-14 lg:pt-8 lg:pb-24">
          <Breadcrumbs tone="dark" items={[{ name: d.common.home, url: href(locale, '/') }, { name: s.title, url: href(locale, '/stringing') }]} />
          <div className="mt-10 max-w-[40rem] lg:mt-16">
            <p className="eyebrow text-ball">{uk ? 'Майстерня TOPSPIN' : 'TOPSPIN workshop'}</p>
            <h1 id="str-h1" className="mt-4 text-display" data-reveal-lines>{s.title}</h1>
            <p className="mt-6 text-[1.2rem] leading-relaxed text-milk/85">{s.lead}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href={href(locale, '/stringing/book')} className="btn btn-primary btn-lg flex-none">
                <Icon name="calendar" size={20} className="btn-icon" />
                <span className="roll" data-label={d.nav.stringingCta}><span>{d.nav.stringingCta}</span></span>
              </Link>
              {next && <p className="flex items-center gap-2 font-semibold"><span className="relative flex size-2.5"><span className="absolute inline-flex size-full animate-ping rounded-full bg-ball opacity-60" /><span className="relative inline-flex size-2.5 rounded-full bg-ball" /></span>{s.nextSlot}: {next}</p>}
            </div>
          </div>
          <div className="relative mt-10 aspect-[16/10] overflow-hidden rounded-[1rem] lg:hidden">
            <Image src="/img/art/stringbed.webp" alt="" fill sizes="100vw" className="object-cover" />
          </div>
          <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-[1rem] bg-white/12 lg:mt-20 lg:max-w-[46rem] lg:grid-cols-4">
            {kpis.map((k, i) => (
              <div key={i} className="flex flex-col-reverse bg-court-800/90 p-4 backdrop-blur sm:p-5" data-reveal style={{ ['--d' as string]: i * 70 }}>
                <dt className="mt-1 text-[0.92rem] leading-snug text-milk/80">{k.l}</dt>
                <dd className="font-display text-[2.2rem] leading-none font-bold tracking-tight tabular">{k.v}<span className="ml-1 text-[1rem] text-ball">{k.u}</span></dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* steps */}
      <section className="container-x py-20 lg:py-28" aria-labelledby="steps-title">
        <h2 id="steps-title" className="text-h1 max-w-2xl" data-reveal-lines>{uk ? 'Три кроки до свіжої струни' : 'Three steps to fresh strings'}</h2>
        <ol className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-3">
          {s.steps.map((st, i) => (
            <li key={st.t} data-reveal style={{ ['--d' as string]: i * 100 }} className="relative overflow-hidden rounded-[1rem] bg-paper p-6 sm:p-8">
              <span className="font-display text-[6rem] leading-[0.8] font-bold tracking-[-0.06em] text-court/12 tabular" aria-hidden>0{i + 1}</span>
              <h3 className="mt-4 text-h3">{st.t}</h3>
              <p className="mt-2 text-[1.05rem] text-graphite/80">{st.d}</p>
              {i === 1 && <p className="mt-4 flex items-center gap-2 text-[0.95rem] font-semibold"><Icon name="pin" size={18} className="text-court" />{d.footer.address}</p>}
            </li>
          ))}
        </ol>
      </section>

      {/* tension */}
      <section className="bg-court-950 text-milk" aria-labelledby="tension-title">
        <div className="container-x py-20 lg:py-28">
          <p className="eyebrow text-ball">{s.form.tension}</p>
          <h2 id="tension-title" className="mt-3 text-h1" data-reveal-lines>{s.guideTitle}</h2>
          <div className="mt-12"><TensionGuide /></div>
        </div>
      </section>

      {/* prices */}
      <section className="container-x grid grid-cols-1 gap-10 py-20 lg:grid-cols-12 lg:py-28" aria-labelledby="price-title">
        <div className="lg:col-span-5">
          <h2 id="price-title" className="text-h1" data-reveal-lines>{uk ? 'Ціни' : 'Prices'}</h2>
          <p className="mt-4 max-w-md text-[1.1rem] text-graphite/80">{uk ? 'Без доплат за гібрид, логотип на струнах і перевірку рами. Ціну струни бачите одразу при записі.' : 'No extra charges for hybrids, stencilling or a frame check. You see the string price right when booking.'}</p>
          <figure className="mt-10 rounded-[1rem] bg-graphite p-6 text-milk sm:p-8">
            <blockquote className="font-serif text-[1.3rem] leading-snug italic">
              {uk ? '«Струна — це двигун ракетки. Та сама рама з іншою струною й натягом грає як зовсім інша ракетка.»' : '“The string is the engine of the racket. The same frame with a different string and tension plays like a different racket.”'}
            </blockquote>
            <figcaption className="mt-5 flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-full bg-ball font-display text-[1.1rem] font-bold text-graphite">{d.coaches.maksym.name.slice(0, 1)}</span>
              <span><span className="block font-semibold">{d.coaches.maksym.name}</span><span className="block text-[0.92rem] text-milk/75">{d.coaches.maksym.role}</span></span>
            </figcaption>
          </figure>
        </div>
        <dl className="divide-y divide-line border-y border-line lg:col-span-7">
          {prices.map((p, i) => (
            <div key={i} className="flex items-center justify-between gap-6 py-5 sm:py-6" data-reveal style={{ ['--d' as string]: i * 60 }}>
              <dt>
                <span className="block text-[1.2rem] font-semibold sm:text-[1.35rem]">{p.t}</span>
                <span className="mt-0.5 block text-ink-soft">{p.n}</span>
              </dt>
              <dd className="font-display text-[1.8rem] font-bold tracking-tight tabular sm:text-[2.2rem]">{p.v}</dd>
            </div>
          ))}
          <div className="pt-8">
            <Link href={href(locale, '/stringing/book')} className="btn btn-dark btn-lg"><span className="roll" data-label={d.nav.stringingCta}><span>{d.nav.stringingCta}</span></span></Link>
          </div>
        </dl>
      </section>

      {/* strings */}
      <section className="container-x pb-20 lg:pb-28">
        <Rail items={strings} title={uk ? 'Популярні струни' : 'Popular strings'} />
        <Link href={href(locale, '/catalog/strings')} className="link-u mt-6 inline-block font-semibold">{uk ? 'Усі струни' : 'All strings'} →</Link>
      </section>

      {/* faq */}
      <section className="bg-paper" aria-labelledby="sfaq-title">
        <div className="container-x grid grid-cols-1 gap-10 py-20 lg:grid-cols-12 lg:py-28">
          <div className="lg:col-span-4">
            <h2 id="sfaq-title" className="text-h1" data-reveal-lines>{s.faqTitle}</h2>
            <a href={CONTACTS.telegram} target="_blank" rel="noopener noreferrer" className="btn btn-outline mt-8"><Icon name="telegram" size={20} />{d.nav.telegram}</a>
          </div>
          <div className="lg:col-span-8"><FaqList items={faq.stringing} locale={locale} /></div>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(service) }} />
    </>
  );
}
