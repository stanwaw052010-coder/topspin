import type { Metadata } from 'next';
import { getDict } from '@/lib/i18n';
import { href } from '@/lib/i18n/config';
import { alternates } from '@/lib/seo';
import { CONTACTS } from '@/lib/contacts';
import { PageHero } from '@/components/content/PageHero';
import { ShowroomMap } from '@/components/home/ShowroomMap';
import { LeadForm } from '@/components/forms/LeadForm';
import { Icon, type IconName } from '@/components/ui/Icon';
import type { Locale } from '@/lib/types';

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const uk = locale === 'uk';
  return {
    title: uk ? 'Контакти — шоурум TOPSPIN на Антоновича, 48' : 'Contacts — TOPSPIN showroom at 48 Antonovycha St',
    description: uk ? 'Київ, вул. Антоновича, 48. Пн–Сб 10:00–20:00, Нд 11:00–18:00. +380 67 123-45-67, Telegram @topspin_ua.' : 'Kyiv, 48 Antonovycha St. Mon–Sat 10:00–20:00, Sun 11:00–18:00. +380 67 123-45-67, Telegram @topspin_ua.',
    alternates: alternates(locale, '/contacts'),
  };
}

export default async function ContactsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const d = getDict(locale);
  const uk = locale === 'uk';
  const channels: { icon: IconName; label: string; value: string; href: string; note: string; primary?: boolean }[] = [
    { icon: 'telegram', label: 'Telegram', value: CONTACTS.telegramHandle, href: CONTACTS.telegram, note: uk ? 'Найшвидший спосіб зв’язатися в робочий час' : 'The fastest way to reach us during opening hours', primary: true },
    { icon: 'phone', label: uk ? 'Телефон' : 'Phone', value: CONTACTS.phone, href: CONTACTS.phoneHref, note: d.footer.hours },
    { icon: 'mail', label: 'Email', value: CONTACTS.email, href: `mailto:${CONTACTS.email}`, note: uk ? 'Для рахунків, співпраці й документів' : 'For invoices, partnerships and documents' },
    { icon: 'instagram', label: 'Instagram', value: CONTACTS.instagramHandle, href: CONTACTS.instagram, note: uk ? 'Новинки, огляди й життя майстерні' : 'New arrivals, reviews and workshop life' },
  ];
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'SportingGoodsStore',
    name: 'TOPSPIN',
    telephone: CONTACTS.phone,
    email: CONTACTS.email,
    address: { '@type': 'PostalAddress', streetAddress: uk ? 'вул. Антоновича, 48' : '48 Antonovycha St', addressLocality: uk ? 'Київ' : 'Kyiv', addressCountry: 'UA' },
    geo: { '@type': 'GeoCoordinates', latitude: CONTACTS.geo.lat, longitude: CONTACTS.geo.lng },
    openingHoursSpecification: [
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '10:00', closes: '20:00' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Sunday', opens: '11:00', closes: '18:00' },
    ],
    sameAs: [CONTACTS.instagram, CONTACTS.telegram],
  };

  return (
    <>
      <PageHero
        crumbs={[{ name: d.common.home, url: href(locale, '/') }, { name: d.nav.contacts, url: href(locale, '/contacts') }]}
        eyebrow={d.nav.contacts}
        title={d.home.showroomTitle}
        lead={d.home.showroomLead}
        aside={
          <div className="rounded-[1rem] bg-court-800/80 p-6 backdrop-blur sm:p-8">
            <p className="flex items-start gap-3 text-[1.25rem] font-semibold"><Icon name="pin" className="mt-1 flex-none text-ball" />{d.footer.address}</p>
            <dl className="mt-5 space-y-2 text-[1.05rem]">
              <div className="flex justify-between gap-4 border-b border-white/12 pb-2"><dt className="text-milk/75">{uk ? 'Пн–Сб' : 'Mon–Sat'}</dt><dd className="font-semibold tabular">10:00–20:00</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-milk/75">{uk ? 'Неділя' : 'Sunday'}</dt><dd className="font-semibold tabular">11:00–18:00</dd></div>
            </dl>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <a href={CONTACTS.mapsRoute} target="_blank" rel="noopener noreferrer" className="btn btn-primary flex-1"><Icon name="pin" size={20} />{d.home.route}</a>
              <a href={CONTACTS.phoneHref} className="btn btn-ghost-light flex-1"><Icon name="phone" size={20} />{d.home.call}</a>
            </div>
          </div>
        }
      />

      <section className="container-x py-16 lg:py-24" aria-label={uk ? 'Канали зв’язку' : 'Ways to reach us'}>
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {channels.map((c, i) => (
            <li key={c.label} data-reveal style={{ ['--d' as string]: i * 70 }}>
              <a href={c.href} target={c.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className={`group flex h-full flex-col rounded-[1rem] p-6 transition-transform duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-1 ${c.primary ? 'bg-ball text-graphite' : 'bg-paper'}`}>
                <span className="flex items-center justify-between">
                  <span className={`grid size-12 place-items-center rounded-full ${c.primary ? 'bg-graphite text-ball' : 'bg-milk-200'}`}><Icon name={c.icon} size={22} /></span>
                  <Icon name="arrowUpRight" size={20} className="transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
                <span className="mt-8 block text-[0.92rem] font-semibold tracking-[0.08em] uppercase opacity-75">{c.label}</span>
                <span className="mt-1 block font-display text-[1.4rem] font-bold tracking-tight break-words">{c.value}</span>
                <span className="mt-2 block text-[0.98rem] opacity-80">{c.note}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-x pb-16 lg:pb-24" aria-labelledby="map-title">
        <h2 id="map-title" className="sr-only">{uk ? 'Карта' : 'Map'}</h2>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="min-h-[24rem] overflow-hidden rounded-[1rem] lg:col-span-8 lg:min-h-[32rem]"><ShowroomMap /></div>
          <div className="rounded-[1rem] bg-paper p-6 sm:p-8 lg:col-span-4">
            <h3 className="text-h3">{uk ? 'Як дістатися' : 'Getting here'}</h3>
            <ul className="mt-5 space-y-4 text-[1.05rem]">
              <li className="flex gap-3"><Icon name="pin" className="mt-0.5 flex-none text-court" />{uk ? 'Київ, вул. Антоновича, 48 — прокладіть маршрут кнопкою вище.' : 'Kyiv, 48 Antonovycha St — use the route button above.'}</li>
              <li className="flex gap-3"><Icon name="truck" className="mt-0.5 flex-none text-court" />{uk ? 'Ракетку на перетяжку просто залиште на касі — це займе дві хвилини.' : 'Just leave your racket for stringing at the till — it takes two minutes.'}</li>
              <li className="flex gap-3"><Icon name="clock" className="mt-0.5 flex-none text-court" />{uk ? 'Хочете тест-ракетку чи підбір? Напишіть заздалегідь — підготуємо.' : 'Want a demo racket or a fitting? Message us in advance and we’ll prepare.'}</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-court text-milk" aria-labelledby="write-title">
        <div className="container-x grid grid-cols-1 gap-10 py-20 lg:grid-cols-12 lg:py-28">
          <div className="lg:col-span-5">
            <h2 id="write-title" className="text-h1" data-reveal-lines>{uk ? 'Напишіть нам' : 'Write to us'}</h2>
            <p className="mt-4 max-w-md text-[1.1rem] text-milk/85">{uk ? 'Питання про ракетку, наявність, замовлення чи співпрацю — відповімо протягом робочого дня.' : 'Questions about a racket, stock, an order or a partnership — we’ll reply within a business day.'}</p>
          </div>
          <div className="rounded-[1rem] bg-milk p-6 text-graphite sm:p-8 lg:col-span-7"><LeadForm kind="contact" messageRequired /></div>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
