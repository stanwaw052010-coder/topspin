import Link from 'next/link';
import type { Metadata } from 'next';
import { Hero } from '@/components/home/Hero';
import { BrandTicker, CategoryMosaic, FinderTeaser, StringingBand, PadelBlock, WhyUs, CoachTips, InstaBlock } from '@/components/home/Blocks';
import { NewArrivals } from '@/components/home/NewArrivals';
import { PromoSlider } from '@/components/home/PromoSlider';
import { KidsByAge } from '@/components/home/KidsByAge';
import { ShowroomMap } from '@/components/home/ShowroomMap';
import { SectionHead } from '@/components/ui/SectionHead';
import { Icon } from '@/components/ui/Icon';
import { getDict } from '@/lib/i18n';
import { href, isLocale } from '@/lib/i18n/config';
import { cards, categoryCounts, getProducts, inCategory } from '@/lib/server/catalog';
import { getBanners, getPosts } from '@/lib/server/content';
import { nextSlotLabel } from '@/lib/server/format';
import { instagramFeed } from '@/lib/server/integrations/instagram';
import { alternates, orgLd } from '@/lib/seo';
import type { Locale } from '@/lib/types';

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const d = getDict(locale as Locale);
  return { title: { absolute: d.meta.title }, alternates: alternates(locale as Locale, '/') };
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = (isLocale(raw) ? raw : 'uk') as Locale;
  const d = getDict(locale);
  const all = getProducts();
  const newest = all.filter((p) => p.isNew).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const newCards = cards(newest, locale).map((c, i) => ({ ...c, cats: [newest[i].category, ...(newest[i].extraCategories ?? [])] }));
  const juniors = all.filter((p) => p.type === 'junior-racket');
  const kidCards = cards(juniors, locale).map((c, i) => ({ ...c, ages: juniors[i].ages }));
  const counts = categoryCounts();
  const slot = nextSlotLabel(locale);
  const feed = await instagramFeed();
  const padelCount = all.filter((p) => inCategory(p, 'padel')).length;

  return (
    <>
      <Hero locale={locale} nextSlot={slot} />
      <BrandTicker />
      <CategoryMosaic locale={locale} counts={counts} />

      <section className="pb-20 lg:pb-28" aria-label={d.home.campaignsTitle}>
        <PromoSlider banners={getBanners()} />
      </section>

      <FinderTeaser locale={locale} />

      <section className="container-x py-20 lg:py-28" aria-labelledby="new-title">
        <SectionHead id="new-title" eyebrow={d.common.new} title={d.home.newTitle} lead={d.home.newLead} link={{ href: href(locale, '/catalog?new=1&sort=new'), label: d.common.showAll }} className="mb-10" />
        <NewArrivals items={newCards} />
      </section>

      <div className="bg-milk-200/60">
        <StringingBand locale={locale} nextSlot={slot} />
      </div>

      <section className="container-x py-20 lg:py-28" aria-labelledby="kids-title">
        <SectionHead id="kids-title" eyebrow={d.nav.byLevel + ' · ' + d.levels.kid} title={d.home.kidsTitle} lead={d.home.kidsLead} className="mb-10" />
        <KidsByAge items={kidCards} />
      </section>

      <PadelBlock locale={locale} count={padelCount} />
      <WhyUs locale={locale} />

      <div className="bg-milk-200/60">
        <CoachTips locale={locale} posts={getPosts()} />
      </div>

      <section className="container-x py-20 lg:py-28" aria-labelledby="showroom-title">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="flex flex-col rounded-[1rem] bg-court p-6 text-milk sm:p-10 lg:col-span-5 on-dark">
            <SectionHead id="showroom-title" tone="dark" align="left" eyebrow={d.nav.contacts} title={d.home.showroomTitle} lead={d.home.showroomLead} />
            <dl className="mt-8 grid gap-4 text-[1.02rem]">
              <div className="flex gap-3"><Icon name="pin" className="mt-0.5 flex-none text-ball" /><div><dt className="sr-only">Address</dt><dd className="font-semibold">{d.footer.address}</dd></div></div>
              <div className="flex gap-3"><Icon name="clock" className="mt-0.5 flex-none text-ball" /><div><dt className="sr-only">Hours</dt><dd>{d.footer.hours}</dd></div></div>
              <div className="flex gap-3"><Icon name="racket" className="mt-0.5 flex-none text-ball" /><div><dt className="sr-only">Test court</dt><dd>{locale === 'uk' ? 'Тест-драйв ракеток — на корті клубу-партнера' : 'Racket test drives on our partner club’s court'}</dd></div></div>
            </dl>
            <div className="mt-auto flex flex-col gap-2 pt-10 sm:flex-row">
              <a href="https://www.google.com/maps/dir/?api=1&destination=%D0%9A%D0%B8%D1%97%D0%B2%2C%20%D0%90%D0%BD%D1%82%D0%BE%D0%BD%D0%BE%D0%B2%D0%B8%D1%87%D0%B0%2C%2048" target="_blank" rel="noopener noreferrer" className="btn btn-primary flex-1"><Icon name="pin" size={20} />{d.home.route}</a>
              <a href="tel:+380671234567" className="btn btn-ghost-light flex-1"><Icon name="phone" size={20} />{d.home.call}</a>
            </div>
          </div>
          <div className="lg:col-span-7">
            <ShowroomMap />
          </div>
        </div>
      </section>

      <InstaBlock locale={locale} feed={feed} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd()) }} />
    </>
  );
}
