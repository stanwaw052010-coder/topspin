import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { dateFmt, getDict, plural } from '@/lib/i18n';
import { href } from '@/lib/i18n/config';
import { alternates } from '@/lib/seo';
import { getPosts } from '@/lib/server/content';
import { postTags, type Post } from '@/lib/data/posts';
import { PageHero } from '@/components/content/PageHero';
import { PostCard } from '@/components/home/Blocks';
import type { Locale } from '@/lib/types';

export async function generateMetadata({ params, searchParams }: { params: Promise<{ locale: Locale }>; searchParams: Promise<{ tag?: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const { tag } = await searchParams;
  const uk = locale === 'uk';
  return {
    title: uk ? 'Блог: поради тренерів TOPSPIN' : 'Blog: tips from TOPSPIN coaches',
    description: uk ? 'Як обрати ракетку, з яким натягом грати, коли міняти обмотку й що купити дитині — коротко, від тренерів, які самі грають.' : 'How to pick a racket, which tension to play, when to change your overgrip and what to buy for kids — short, from coaches who play.',
    alternates: alternates(locale, '/blog'),
    ...(tag ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function BlogPage({ params, searchParams }: { params: Promise<{ locale: Locale }>; searchParams: Promise<{ tag?: string }> }) {
  const { locale } = await params;
  const { tag: rawTag } = await searchParams;
  const d = getDict(locale);
  const uk = locale === 'uk';
  const all = getPosts();
  const tag = rawTag && rawTag in postTags ? (rawTag as Post['tag']) : undefined;
  const posts = tag ? all.filter((p) => p.tag === tag) : all;
  const [lead, ...rest] = posts;
  const counts = Object.fromEntries(Object.keys(postTags).map((k) => [k, all.filter((p) => p.tag === k).length]));
  const chip = (active: boolean) => `inline-flex min-h-11 items-center gap-2 rounded-full border px-4 font-semibold transition-colors ${active ? 'border-graphite bg-graphite text-milk' : 'border-line bg-white hover:border-graphite'}`;

  return (
    <>
      <PageHero
        tone="milk"
        crumbs={[{ name: d.common.home, url: href(locale, '/') }, { name: d.nav.blog, url: href(locale, '/blog') }]}
        eyebrow={uk ? 'Пишуть тренери' : 'Written by coaches'}
        title={uk ? 'Корисне про теніс' : 'Useful tennis notes'}
        lead={uk ? 'Коротко й по ділу: як обрати ракетку, з яким натягом грати і що купити дитині. Без реклами брендів — лише те, що ми самі перевірили на корті.' : 'Short and to the point: choosing a racket, picking a tension and gearing up kids. No brand hype — only what we’ve tested on court ourselves.'}
        aside={
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
            {(['maksym', 'olena'] as const).map((k) => (
              <li key={k} className="flex items-center gap-4 rounded-[0.9rem] bg-white p-5">
                <span className="grid size-14 flex-none place-items-center rounded-full bg-court font-display text-[1.5rem] font-bold text-ball" aria-hidden>{d.coaches[k].name.slice(0, 1)}</span>
                <span className="leading-tight">
                  <span className="block text-[1.15rem] font-semibold">{d.coaches[k].name}</span>
                  <span className="text-[0.98rem] text-ink-soft">{d.coaches[k].role} · {(() => { const n = all.filter((p) => p.author === k).length; return `${n} ${plural(n, locale, { uk: ['стаття', 'статті', 'статей'], en: ['article', 'articles'] })}`; })()}</span>
                </span>
              </li>
            ))}
          </ul>
        }
      />

      <section className="container-x pb-20 lg:pb-28">
        <nav aria-label={uk ? 'Теми' : 'Topics'} className="scrollbar-none -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <ul className="flex gap-2">
            <li><Link href={href(locale, '/blog')} className={chip(!tag)} aria-current={!tag ? 'page' : undefined}>{uk ? 'Усі' : 'All'} <span className="tabular opacity-60">{all.length}</span></Link></li>
            {(Object.keys(postTags) as Post['tag'][]).filter((k) => counts[k]).map((k) => (
              <li key={k}><Link href={href(locale, `/blog?tag=${k}`)} className={chip(tag === k)} aria-current={tag === k ? 'page' : undefined} scroll={false}>{postTags[k][locale]} <span className="tabular opacity-60">{counts[k]}</span></Link></li>
            ))}
          </ul>
        </nav>

        {!lead ? (
          <p className="mt-12 text-[1.1rem]">{uk ? 'У цій темі поки немає статей.' : 'No articles in this topic yet.'}</p>
        ) : (
          <>
            <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-14" data-reveal>
              <Link href={href(locale, `/blog/${lead.slug}`)} className="group relative block aspect-[4/3] overflow-hidden rounded-[1.1rem] lg:col-span-7 lg:aspect-[16/12]" style={{ background: lead.coverBg }} tabIndex={-1} aria-hidden>
                <span className="strings-bg absolute inset-0 opacity-60" />
                <Image src={lead.cover} alt="" fill priority sizes="(min-width:1024px) 55vw, 92vw" className="object-contain p-[8%] transition-transform duration-[1.1s] ease-[var(--ease-out-expo)] group-hover:scale-[1.05] group-hover:rotate-[-2deg]" />
              </Link>
              <div className="lg:col-span-5">
                <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[0.95rem] text-ink-soft">
                  <span className="badge badge-soft">{postTags[lead.tag][locale]}</span>
                  <span>{dateFmt(lead.date, locale)} · {lead.readMin} {uk ? 'хв' : 'min'} · {d.coaches[lead.author].name}</span>
                </p>
                <h2 className="mt-4 font-display text-[2rem] leading-[1.04] font-bold tracking-[-0.035em] sm:text-[2.7rem]">
                  <Link href={href(locale, `/blog/${lead.slug}`)} className="hover:text-court">{lead.title[locale]}</Link>
                </h2>
                <p className="mt-4 text-[1.12rem] leading-relaxed text-graphite/80">{lead.excerpt[locale]}</p>
                {lead.body.some((b) => b.t === 'h2') && (
                  <ol className="mt-7 space-y-2.5 border-l-2 border-ball pl-5">
                    {lead.body.filter((b) => b.t === 'h2').slice(0, 4).map((b, i) => (
                      <li key={i} className="text-[1.04rem]"><span className="mr-2 font-display font-bold tabular text-court">{String(i + 1).padStart(2, '0')}</span>{(b as { uk: string; en: string })[locale]}</li>
                    ))}
                  </ol>
                )}
                <Link href={href(locale, `/blog/${lead.slug}`)} className="btn btn-dark mt-8">{uk ? 'Читати статтю' : 'Read article'}</Link>
              </div>
            </div>
            {rest.length > 0 && (
              <ul className="mt-16 grid grid-cols-1 gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
                {rest.map((p, i) => (
                  <li key={p.slug} data-reveal style={{ ['--d' as string]: (i % 3) * 90 }}><PostCard post={p} locale={locale} /></li>
                ))}
              </ul>
            )}
          </>
        )}
      </section>
    </>
  );
}
