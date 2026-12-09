import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { dateFmt, getDict } from '@/lib/i18n';
import { href, SITE_URL } from '@/lib/i18n/config';
import { alternates } from '@/lib/seo';
import { getPost, getPosts } from '@/lib/server/content';
import { cards, getProduct } from '@/lib/server/catalog';
import { postTags, type Block } from '@/lib/data/posts';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { PostCard } from '@/components/home/Blocks';
import { Rail } from '@/components/product/Extras';
import { Share } from '@/components/content/Share';
import { Icon } from '@/components/ui/Icon';
import { CONTACTS } from '@/lib/contacts';
import type { Locale, Product } from '@/lib/types';

export const revalidate = 300;
export const generateStaticParams = () => getPosts().map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return {
    title: post.title[locale],
    description: post.excerpt[locale],
    alternates: alternates(locale, `/blog/${slug}`),
    openGraph: { type: 'article', title: post.title[locale], description: post.excerpt[locale], publishedTime: post.date, images: [{ url: post.cover }] },
  };
}

function Body({ blocks, locale }: { blocks: Block[]; locale: Locale }) {
  let h = 0;
  return (
    <div className="prose-ts">
      {blocks.map((b, i) => {
        if (b.t === 'ul') return <ul key={i}>{b[locale].map((li, j) => <li key={j}>{li}</li>)}</ul>;
        if (b.t === 'h2') return <h2 key={i} id={`s${++h}`} className="scroll-mt-28">{b[locale]}</h2>;
        if (b.t === 'quote') return <blockquote key={i}>{b[locale]}</blockquote>;
        return <p key={i}>{b[locale]}</p>;
      })}
    </div>
  );
}

export default async function ArticlePage({ params }: { params: Promise<{ locale: Locale; slug: string }> }) {
  const { locale, slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const d = getDict(locale);
  const uk = locale === 'uk';
  const coach = d.coaches[post.author];
  const toc = post.body.filter((b) => b.t === 'h2') as { uk: string; en: string }[];
  const products = cards((post.products ?? []).map((s) => getProduct(s)).filter((p): p is Product => !!p), locale);
  const others = getPosts().filter((p) => p.slug !== post.slug);
  const related = [...others.filter((p) => p.tag === post.tag), ...others.filter((p) => p.tag !== post.tag)].slice(0, 3);
  const url = `${SITE_URL}${href(locale, `/blog/${post.slug}`)}`;
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title[locale],
    description: post.excerpt[locale],
    datePublished: post.date,
    inLanguage: locale === 'uk' ? 'uk-UA' : 'en',
    image: `${SITE_URL}${post.cover}`,
    mainEntityOfPage: url,
    author: { '@type': 'Person', name: coach.name, jobTitle: coach.role },
    publisher: { '@type': 'Organization', name: 'TOPSPIN', logo: { '@type': 'ImageObject', url: `${SITE_URL}/icon.svg` } },
  };

  return (
    <article>
      <header className="container-x pt-6 lg:pt-8">
        <Breadcrumbs items={[{ name: d.common.home, url: href(locale, '/') }, { name: d.nav.blog, url: href(locale, '/blog') }, { name: post.title[locale], url: href(locale, `/blog/${post.slug}`) }]} />
        <div className="mt-10 max-w-5xl lg:mt-14">
          <Link href={href(locale, `/blog?tag=${post.tag}`)} className="badge badge-soft">{postTags[post.tag][locale]}</Link>
          <h1 className="mt-5 text-display" data-reveal-lines>{post.title[locale]}</h1>
          <p className="mt-6 max-w-3xl text-[1.25rem] leading-relaxed text-graphite/80">{post.excerpt[locale]}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <span className="flex items-center gap-3">
              <span className="grid size-12 place-items-center rounded-full bg-court font-display text-[1.3rem] font-bold text-ball" aria-hidden>{coach.name.slice(0, 1)}</span>
              <span className="leading-tight"><span className="block font-semibold">{coach.name}</span><span className="text-[0.95rem] text-ink-soft">{coach.role}</span></span>
            </span>
            <span className="text-[1rem] text-ink-soft"><time dateTime={post.date}>{dateFmt(post.date, locale)}</time> · {post.readMin} {uk ? 'хв читання' : 'min read'}</span>
          </div>
        </div>
      </header>

      <div className="container-x mt-10 lg:mt-14">
        <div className="relative aspect-[16/10] overflow-hidden rounded-[1.1rem] sm:aspect-[21/9]" style={{ background: post.coverBg }} data-reveal>
          <span className="strings-bg absolute inset-0 opacity-60" aria-hidden />
          <Image src={post.cover} alt="" fill priority sizes="(min-width:1440px) 1360px, 96vw" className="hero-float object-contain p-[6%]" />
        </div>
      </div>

      <div className="container-x mt-12 grid grid-cols-1 gap-10 lg:mt-20 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <div className="space-y-8 lg:sticky lg:top-28">
            {toc.length > 1 && (
              <nav aria-label={uk ? 'Зміст' : 'Contents'} className="hidden lg:block">
                <p className="eyebrow">{uk ? 'Зміст' : 'Contents'}</p>
                <ol className="mt-4 space-y-2.5 border-l-2 border-line">
                  {toc.map((t, i) => (
                    <li key={i}><a href={`#s${i + 1}`} className="-ml-[2px] block border-l-2 border-transparent pl-4 text-[1rem] leading-snug hover:border-court hover:text-court">{t[locale]}</a></li>
                  ))}
                </ol>
              </nav>
            )}
            <div>
              <p className="eyebrow">{uk ? 'Поділитися' : 'Share'}</p>
              <div className="mt-3"><Share title={post.title[locale]} /></div>
            </div>
          </div>
        </aside>
        <div className="lg:col-span-7">
          <Body blocks={post.body} locale={locale} />
          <div className="mt-14 grid grid-cols-1 gap-5 rounded-[1rem] bg-court p-7 text-milk sm:grid-cols-[auto_1fr] sm:items-center sm:p-9">
            <span className="grid size-16 place-items-center rounded-full bg-ball font-display text-[1.8rem] font-bold text-court" aria-hidden>{coach.name.slice(0, 1)}</span>
            <div>
              <p className="text-h3">{uk ? `Є питання до ${post.author === 'maksym' ? 'Максима' : 'Олени'}?` : `Questions for ${coach.name}?`}</p>
              <p className="mt-1.5 text-milk/85">{uk ? 'Напишіть у Telegram — відповімо особисто й підкажемо під вашу гру.' : 'Message us on Telegram — we’ll reply personally and advise for your game.'}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <a href={CONTACTS.telegram} target="_blank" rel="noopener noreferrer" className="btn btn-primary"><Icon name="telegram" size={18} /> Telegram</a>
                <Link href={href(locale, '/racket-finder')} className="btn btn-ghost-light">{d.nav.finder}</Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {products.length > 0 && (
        <div className="container-x mt-20 lg:mt-28">
          <Rail items={products} title={uk ? 'Згадані у статті' : 'Mentioned in this article'} />
        </div>
      )}

      {related.length > 0 && (
        <section className="container-x py-20 lg:py-28" aria-labelledby="more-title">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="more-title" className="text-h2">{uk ? 'Читайте також' : 'Read next'}</h2>
            <Link href={href(locale, '/blog')} className="link-u font-semibold">{d.common.showAll} →</Link>
          </div>
          <ul className="mt-10 grid grid-cols-1 gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => <li key={p.slug}><PostCard post={p} locale={locale} /></li>)}
          </ul>
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </article>
  );
}
