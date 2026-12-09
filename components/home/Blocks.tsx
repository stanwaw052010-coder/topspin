import Image from 'next/image';
import Link from 'next/link';
import { getDict, fmt, dateFmt } from '@/lib/i18n';
import { href } from '@/lib/i18n/config';
import { categoryMap } from '@/lib/data/categories';
import { brands } from '@/lib/data/brands';
import { postTags, type Post } from '@/lib/data/posts';
import { Icon } from '../ui/Icon';
import { SectionHead } from '../ui/SectionHead';
import { BallMark } from '../brand/Logo';
import type { CategoryId, Locale } from '@/lib/types';
import type { InstaPost } from '@/lib/server/integrations/instagram';

/* ---------------- Brand ticker ---------------- */
export function BrandTicker() {
  const names = brands.filter((b) => b.id !== 'topspin').map((b) => b.name);
  const row = (
    <div className="flex flex-none items-center gap-10 pr-10 sm:gap-14 sm:pr-14">
      {names.map((n) => (
        <span key={n} className="flex items-center gap-10 sm:gap-14">
          <span className="font-display text-[1.7rem] font-bold tracking-[-0.03em] whitespace-nowrap text-graphite/85 sm:text-[2.3rem]">{n}</span>
          <BallMark className="size-5 flex-none sm:size-6" />
        </span>
      ))}
    </div>
  );
  return (
    <div className="ticker overflow-hidden border-b border-line bg-milk py-6 sm:py-8" aria-label="Brands">
      <div className="ticker-track flex w-max">
        {row}
        <div aria-hidden className="flex">{row}</div>
      </div>
    </div>
  );
}

/* ---------------- Category mosaic ---------------- */
const tiles: { id: CategoryId; img: string; cls: string; imgCls: string }[] = [
  { id: 'rackets', img: '/img/art/finder-trio.webp', cls: 'col-span-2 row-span-2 lg:col-span-6 lg:row-span-2', imgCls: 'right-[-6%] bottom-[-10%] w-[88%] lg:w-[min(78%,30rem)] rotate-[-4deg]' },
  { id: 'strings', img: '/img/art/strings-trio.webp', cls: 'lg:col-span-3', imgCls: 'right-[-6%] bottom-[-8%] w-[66%] sm:w-[64%]' },
  { id: 'balls', img: '/img/p/babolat-gold-championship-2.webp', cls: 'lg:col-span-3', imgCls: 'right-[-6%] bottom-[-8%] w-[66%] sm:w-[64%]' },
  { id: 'shoes', img: '/img/p/asics-gel-resolution-9-1.webp', cls: 'lg:col-span-3', imgCls: 'right-[-6%] bottom-[-8%] w-[66%] sm:w-[64%] rotate-[-8deg]' },
  { id: 'padel', img: '/img/art/padel-hero.webp', cls: 'lg:col-span-3', imgCls: 'right-[-6%] bottom-[-8%] w-[66%] sm:w-[64%] rotate-[10deg]' },
  { id: 'kids', img: '/img/art/kids-hero.webp', cls: 'lg:col-span-3', imgCls: 'right-[-6%] bottom-[-8%] w-[66%] sm:w-[64%]' },
  { id: 'apparel', img: '/img/p/nike-court-advantage-polo-1.webp', cls: 'lg:col-span-3', imgCls: 'right-[-6%] bottom-[-8%] w-[66%] sm:w-[64%] rotate-[6deg]' },
  { id: 'bags', img: '/img/p/wilson-super-tour-9-pack-1.webp', cls: 'lg:col-span-3', imgCls: 'right-[-6%] bottom-[-8%] w-[66%] sm:w-[64%] rotate-[-6deg]' },
  { id: 'accessories', img: '/img/p/yonex-super-grap-mix-1.webp', cls: 'lg:col-span-3', imgCls: 'right-[-6%] bottom-[-8%] w-[66%] sm:w-[64%]' },
];

export function CategoryMosaic({ locale, counts }: { locale: Locale; counts: Partial<Record<CategoryId, number>> }) {
  const d = getDict(locale);
  return (
    <section className="container-x py-20 lg:py-28" aria-labelledby="cats-title">
      <SectionHead id="cats-title" eyebrow={d.nav.catalog} title={d.home.categoriesTitle} lead={d.home.categoriesLead} link={{ href: href(locale, '/catalog'), label: d.catalog.allProducts }} />
      <ul className="mt-10 grid auto-rows-[11.5rem] grid-cols-2 gap-2.5 sm:auto-rows-[14rem] sm:gap-3 lg:mt-14 lg:auto-rows-[15.5rem] lg:grid-cols-12">
        {tiles.map((t, i) => {
          const c = categoryMap[t.id];
          const big = t.id === 'rackets';
          return (
            <li key={t.id} data-reveal style={{ ['--d' as string]: (i % 4) * 70 }} className={t.cls}>
              <Link href={href(locale, `/catalog/${t.id}`)} className={`group relative flex h-full flex-col overflow-hidden rounded-[1rem] p-4 sm:p-6 ${big ? 'bg-court text-milk' : 'bg-paper'}`}>
                {big && <span className="strings-bg absolute inset-0 opacity-70" aria-hidden />}
                <span className="relative z-10 flex items-start justify-between gap-2">
                  <span>
                    <span className={`block font-display font-bold tracking-[-0.035em] ${big ? 'text-[2.4rem] leading-[0.95] sm:text-[4.2rem]' : 'text-[1.3rem] leading-tight sm:text-[1.7rem]'}`}>{c.name[locale]}</span>
                    <span className={`mt-1 block text-[0.85rem] font-semibold sm:text-[0.92rem] ${big ? 'text-milk/75' : 'text-ink-soft'}`}>{fmt(d.home.itemsCount, { n: counts[t.id] ?? 0 })}</span>
                  </span>
                  <span className={`grid size-9 flex-none place-items-center rounded-full transition-all duration-500 ease-[var(--ease-out-expo)] group-hover:rotate-[-45deg] sm:size-11 ${big ? 'bg-ball text-graphite' : 'bg-milk text-graphite group-hover:bg-graphite group-hover:text-milk'}`}>
                    <Icon name="arrowRight" size={20} />
                  </span>
                </span>
                {big && <span className="relative z-10 mt-3 hidden max-w-[22rem] text-[1.02rem] text-milk/80 sm:block">{c.intro[locale]}</span>}
                <span className={`pointer-events-none absolute ${t.imgCls} aspect-square transition-transform duration-[1.1s] ease-[var(--ease-out-expo)] group-hover:scale-[1.06] group-hover:-rotate-3`}>
                  <Image src={t.img} alt="" fill sizes={big ? '(min-width:1024px) 40vw, 90vw' : '(min-width:1024px) 20vw, 45vw'} className="object-contain" />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ---------------- Finder teaser ---------------- */
export function FinderTeaser({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  const levels = ['beginner', 'amateur', 'advanced', 'kid'] as const;
  return (
    <section className="on-dark relative overflow-hidden bg-court-900 text-milk" aria-labelledby="finder-title">
      <div className="strings-bg pointer-events-none absolute inset-0" aria-hidden />
      <div className="container-x relative grid grid-cols-1 gap-12 py-20 lg:grid-cols-12 lg:items-center lg:py-28">
        <div className="lg:col-span-6">
          <SectionHead id="finder-title" tone="dark" align="left" eyebrow={d.home.finderBadge} title={d.finder.teaserTitle} lead={d.finder.lead} />
          <p data-reveal className="mt-8 text-[0.95rem] font-semibold text-milk/75">{d.finder.teaserLead}</p>
          <ul className="mt-4 grid grid-cols-2 gap-2.5">
            {levels.map((l, i) => (
              <li key={l} data-reveal style={{ ['--d' as string]: i * 70 }}>
                <Link href={href(locale, `/racket-finder?level=${l}`)} className="group flex h-full flex-col rounded-xl bg-white/[0.06] p-4 ring-1 ring-white/12 transition duration-300 hover:bg-ball hover:text-graphite hover:ring-ball sm:p-5">
                  <span className="flex items-center justify-between font-display text-[1.25rem] font-bold tracking-[-0.02em] sm:text-[1.45rem]">
                    {d.levels[l]}
                    <Icon name="arrowRight" size={20} className="transition-transform duration-500 group-hover:translate-x-1" />
                  </span>
                  <span className="mt-1 text-[0.88rem] leading-snug text-milk/70 group-hover:text-graphite/75 sm:text-[0.92rem]">{d.levelsHint[l]}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="relative lg:col-span-6" aria-hidden>
          <div data-reveal="scale" className="parallax-y relative mx-auto aspect-[16/14] w-full max-w-[40rem]">
            <Image src="/img/art/finder-trio.webp" alt="" fill sizes="(min-width:1024px) 45vw, 92vw" className="object-contain drop-shadow-[0_40px_50px_rgba(0,0,0,.35)]" />
          </div>
          <div data-reveal style={{ ['--d' as string]: 300 }} className="absolute bottom-[6%] left-0 rounded-xl bg-milk px-4 py-3 text-graphite shadow-xl sm:left-[4%]">
            <p className="text-[0.8rem] font-semibold text-ink-soft">{d.finder.score}</p>
            <p className="font-display text-[1.6rem] leading-none font-bold tabular">15 · 30 · 40 · <span className="text-court">Game</span></p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Stringing band ---------------- */
export function StringingBand({ locale, nextSlot }: { locale: Locale; nextSlot?: string }) {
  const d = getDict(locale);
  const s = d.stringing;
  return (
    <section className="container-x py-20 lg:py-28" aria-labelledby="str-title">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div data-reveal="scale" className="relative min-h-[22rem] overflow-hidden rounded-[1rem] bg-court lg:col-span-7 lg:min-h-[36rem]">
          <Image src="/img/art/stringbed.webp" alt={locale === 'uk' ? 'Струнне ложе ракетки крупним планом' : 'Close-up of a racket string bed'} fill sizes="(min-width:1024px) 58vw, 100vw" className="parallax-y-slow scale-110 object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-court-950/70 via-transparent to-transparent" aria-hidden />
          <div className="absolute bottom-5 left-5 flex items-end gap-3 text-milk sm:bottom-8 sm:left-8">
            <span className="font-display text-[5.5rem] leading-[0.8] font-bold tracking-[-0.06em] sm:text-[9rem]">24</span>
            <span className="pb-2 text-[1.1rem] leading-tight font-semibold sm:pb-4 sm:text-[1.4rem]">{locale === 'uk' ? 'години' : 'hours'}<br />{locale === 'uk' ? 'і готово' : 'and done'}</span>
          </div>
        </div>
        <div className="flex flex-col rounded-[1rem] bg-paper p-6 sm:p-9 lg:col-span-5">
          <SectionHead id="str-title" align="left" eyebrow={d.nav.stringingShort} title={d.home.stringingTitle} lead={d.home.stringingLead} />
          <dl className="mt-8 divide-y divide-line border-y border-line">
            <div data-reveal className="flex items-baseline justify-between py-3.5"><dt>{s.price}</dt><dd className="text-[1.2rem] font-bold tabular">{s.priceValue}</dd></div>
            <div data-reveal className="flex items-baseline justify-between py-3.5"><dt>{s.express}</dt><dd className="text-[1.2rem] font-bold tabular">{s.expressValue}</dd></div>
            <div data-reveal className="flex items-baseline justify-between gap-4 py-3.5"><dt>{s.freeWithRacket}</dt><dd className="badge badge-new flex-none">0 ₴</dd></div>
          </dl>
          <ol className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {s.steps.map((st, i) => (
              <li key={st.t} data-reveal style={{ ['--d' as string]: i * 80 }}>
                <span className="font-display text-[0.95rem] font-bold text-court-600 tabular">0{i + 1}</span>
                <p className="mt-1 font-semibold leading-snug">{st.t}</p>
                <p className="mt-1 text-[0.92rem] leading-snug text-ink-soft">{st.d}</p>
              </li>
            ))}
          </ol>
          <div className="mt-auto pt-8">
            {nextSlot && (
              <p className="mb-3 flex items-center gap-2 text-[0.95rem]">
                <Icon name="calendar" size={18} className="text-court" /> {s.nextSlot}: <b>{nextSlot}</b>
              </p>
            )}
            <div className="flex flex-col gap-2 sm:flex-row">
              <Link href={href(locale, '/stringing/book')} className="btn btn-primary btn-lg flex-1">
                <span className="roll" data-label={d.nav.stringingCta}><span>{d.nav.stringingCta}</span></span>
              </Link>
              <Link href={href(locale, '/stringing')} className="btn btn-outline btn-lg">{d.common.more}</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Padel ---------------- */
export function PadelBlock({ locale, count }: { locale: Locale; count: number }) {
  const d = getDict(locale);
  return (
    <section className="on-dark relative overflow-hidden bg-graphite text-milk" aria-labelledby="padel-title">
      <div className="container-x grid grid-cols-1 items-center gap-10 py-20 lg:grid-cols-2 lg:py-24">
        <div className="relative order-2 aspect-[16/14] lg:order-1" aria-hidden>
          <span className="absolute inset-[12%] rounded-full bg-court/60 blur-3xl" />
          <Image src="/img/art/padel-hero.webp" alt="" fill sizes="(min-width:1024px) 46vw, 92vw" className="parallax-rot object-contain" />
        </div>
        <div className="order-1 lg:order-2">
          <SectionHead id="padel-title" tone="dark" align="left" eyebrow={fmt(d.home.itemsCount, { n: count })} title={d.home.padelTitle} lead={d.home.padelLead} />
          <div data-reveal className="mt-8 flex flex-wrap gap-2">
            {['Bullpadel', 'Nox', 'Adidas Padel'].map((b) => (
              <span key={b} className="rounded-lg px-3 py-1.5 text-[0.95rem] font-semibold ring-1 ring-white/20">{b}</span>
            ))}
          </div>
          <Link data-reveal href={href(locale, '/catalog/padel')} className="btn btn-primary btn-lg mt-8">
            <span className="roll" data-label={d.home.padelCta}><span>{d.home.padelCta}</span></span>
            <Icon name="arrowRight" size={20} className="btn-icon" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Why ---------------- */
export function WhyUs({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  return (
    <section className="container-x py-20 lg:py-28" aria-labelledby="why-title">
      <SectionHead id="why-title" align="left" eyebrow="TOPSPIN" title={d.home.whyTitle} />
      <ul className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-[1rem] bg-line sm:grid-cols-2 lg:grid-cols-4">
        {d.home.why.map((w, i) => (
          <li key={w.t} data-reveal style={{ ['--d' as string]: i * 90 }} className="bg-milk p-6 sm:p-8">
            <p className="font-display text-[3.2rem] leading-none font-bold tracking-[-0.05em] text-court sm:text-[4rem]">{w.v}</p>
            <p className="mt-5 text-[1.15rem] font-semibold">{w.t}</p>
            <p className="mt-2 text-ink-soft">{w.d}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------------- Blog teaser ---------------- */
export function PostCard({ post, locale, big = false }: { post: Post; locale: Locale; big?: boolean }) {
  const d = getDict(locale);
  return (
    <Link href={href(locale, `/blog/${post.slug}`)} className="group flex h-full flex-col">
      <span className={`relative block overflow-hidden rounded-[1rem] ${big ? 'aspect-[4/3] lg:aspect-[16/11]' : 'aspect-[4/3]'}`} style={{ background: post.coverBg }}>
        <span className="strings-bg absolute inset-0 opacity-60" aria-hidden />
        <Image src={post.cover} alt="" fill sizes={big ? '(min-width:1024px) 50vw, 92vw' : '(min-width:1024px) 30vw, 92vw'} className="object-contain p-[8%] transition-transform duration-[1.1s] ease-[var(--ease-out-expo)] group-hover:scale-[1.05] group-hover:rotate-[-2deg]" />
        <span className="badge badge-soft absolute top-3 left-3 bg-milk">{postTags[post.tag][locale]}</span>
      </span>
      <span className="mt-4 flex items-center gap-2 text-[0.88rem] text-ink-soft">
        {dateFmt(post.date, locale)} · {post.readMin} {locale === 'uk' ? 'хв' : 'min'} · {d.coaches[post.author].name}
      </span>
      <span className={`mt-1.5 block font-display font-bold tracking-[-0.025em] ${big ? 'text-[1.6rem] leading-[1.1] sm:text-[2rem]' : 'text-[1.3rem] leading-[1.15]'}`}>
        <span className="link-u">{post.title[locale]}</span>
      </span>
      <span className="mt-2 line-clamp-2 text-ink-soft">{post.excerpt[locale]}</span>
    </Link>
  );
}

export function CoachTips({ locale, posts }: { locale: Locale; posts: Post[] }) {
  const d = getDict(locale);
  return (
    <section className="container-x py-20 lg:py-28" aria-labelledby="tips-title">
      <SectionHead id="tips-title" eyebrow={d.nav.blog} title={d.home.tipsTitle} lead={d.home.tipsLead} link={{ href: href(locale, '/blog'), label: d.common.showAll }} />
      <ul className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        {posts.slice(0, 3).map((p, i) => (
          <li key={p.slug} data-reveal style={{ ['--d' as string]: i * 90 }}>
            <PostCard post={p} locale={locale} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------------- Instagram ---------------- */
export function InstaBlock({ locale, feed }: { locale: Locale; feed: InstaPost[] | null }) {
  const d = getDict(locale);
  return (
    <section className="container-x pb-20 lg:pb-28" aria-labelledby="insta-title">
      <div className="grid grid-cols-1 items-center gap-8 rounded-[1rem] bg-ball p-6 text-graphite sm:p-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="eyebrow flex items-center gap-2"><Icon name="instagram" size={18} /> Instagram</p>
          <h2 id="insta-title" className="mt-3 text-h2">{d.home.instaTitle}</h2>
          <p className="mt-3 max-w-md text-[1.05rem]">{d.home.instaLead}</p>
          <a href="https://instagram.com/topspin.ua" target="_blank" rel="noopener noreferrer" className="btn btn-dark btn-lg mt-6">
            <span className="roll" data-label={d.home.instaCta}><span>{d.home.instaCta}</span></span>
            <Icon name="arrowUpRight" size={20} className="btn-icon up" />
          </a>
        </div>
        <div className="lg:col-span-7">
          {feed && feed.length ? (
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {feed.slice(0, 8).map((p) => (
                <li key={p.id}>
                  <a href={p.permalink} target="_blank" rel="noopener noreferrer" className="group block aspect-square overflow-hidden rounded-lg bg-graphite/10">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.image} alt={p.caption?.slice(0, 80) ?? 'Instagram'} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <div className="relative grid min-h-[14rem] place-items-center overflow-hidden rounded-xl bg-graphite/[0.06]">
              <p className="relative z-10 max-w-sm px-6 text-center text-[1.05rem] font-semibold">
                {locale === 'uk' ? 'Огляди новинок, поради тренерів і робота стрингерів — щодня в @topspin.ua' : 'New gear, coach tips and stringers at work — daily at @topspin.ua'}
              </p>
              <BallMark className="float-slow absolute -right-6 -bottom-8 size-40 opacity-25" ballColor="var(--color-graphite)" seamColor="var(--color-ball)" />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
