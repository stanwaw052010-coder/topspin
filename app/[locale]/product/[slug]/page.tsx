import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDict } from '@/lib/i18n';
import { href, locales, SITE_URL } from '@/lib/i18n/config';
import { categoryMap } from '@/lib/data/categories';
import { brandMap } from '@/lib/data/brands';
import { cards, getProduct, getProducts, getReviews, ratingMap, related } from '@/lib/server/catalog';
import { productName, variantKind, variantLabel } from '@/lib/catalog/cards';
import { specRows } from '@/lib/catalog/specs';
import { alternates } from '@/lib/seo';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Gallery } from '@/components/product/Gallery';
import { BuyBox } from '@/components/product/BuyBox';
import { Reviews } from '@/components/product/Reviews';
import { Rail, RecentlyViewed, Bundle } from '@/components/product/Extras';
import { Icon } from '@/components/ui/Icon';
import type { ProductDetail, StringOption } from '@/components/product/types';
import type { Locale } from '@/lib/types';

export const revalidate = 300;

export function generateStaticParams() {
  return locales.flatMap((locale) => getProducts().map((p) => ({ locale, slug: p.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const p = getProduct(slug);
  if (!p) return {};
  const name = `${brandMap[p.brand]?.name ?? ''} ${productName(p, locale)}`.trim();
  const title = locale === 'uk' ? `${name} — купити в Києві` : `${name} — buy in Kyiv`;
  return {
    title,
    description: `${p.tagline[locale]}. ${p.description[locale].slice(0, 120)}…`,
    alternates: alternates(locale, `/product/${p.slug}`),
    openGraph: { title, description: p.tagline[locale], images: [{ url: p.images[0], width: 1200, height: 1200, alt: name }], type: 'website' },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ locale: Locale; slug: string }> }) {
  const { locale, slug } = await params;
  const p = getProduct(slug);
  if (!p) notFound();
  const d = getDict(locale);
  const name = productName(p, locale);
  const bName = brandMap[p.brand]?.name ?? p.brand;
  const rm = ratingMap()[p.id];
  const reviews = getReviews(p.id);
  const cat = categoryMap[p.category];
  const all = getProducts();

  const detail: ProductDetail = {
    id: p.id, slug: p.slug, sku: p.sku, name, brand: p.brand, brandName: bName, type: p.type, category: p.category,
    price: p.price, oldPrice: p.oldPrice, images: p.images, isNew: p.isNew, isHit: p.isHit, testDrive: p.testDrive,
    tagline: p.tagline[locale], levels: p.levels, rating: rm?.rating ?? 0, reviews: rm?.count ?? 0, variantKind: variantKind(p),
    variants: p.variants.map((v) => ({ id: v.id, label: variantLabel(v, p, locale), stock: v.stock, showroom: v.showroom, price: v.price })),
  };
  const strings: StringOption[] =
    p.type === 'tennis-racket'
      ? all
          .filter((s) => s.type === 'string-set')
          .sort((a, b) => b.popularity - a.popularity)
          .slice(0, 6)
          .map((s) => ({ id: s.id, name: s.name, brand: brandMap[s.brand]?.name ?? s.brand, price: s.price, material: String(s.specs.material), gauge: Number(s.specs.gauge), inStock: s.variants.some((v) => v.stock > 0), image: s.images[0] }))
      : [];
  const specs = specRows(p, d, locale);
  const rel = cards(related(p, 8), locale);
  const compareGroup = p.type === 'junior-racket' ? 'tennis-racket' : p.type.startsWith('string') ? 'string' : p.category === 'apparel' ? 'apparel' : p.type;
  const discount = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;

  let bundle: { racket: ReturnType<typeof cards>[number]; string: ReturnType<typeof cards>[number]; grip: ReturnType<typeof cards>[number] } | null = null;
  if (p.type === 'tennis-racket' && p.variants.some((v) => v.stock > 0)) {
    const inStock = (x: (typeof all)[number]) => x.variants.some((v) => v.stock > 0);
    const pick = (slugs: string[], type: string) => slugs.map((sl) => all.find((x) => x.slug === sl)).find((x) => x && inStock(x)) ?? all.find((x) => x.type === type && inStock(x));
    const s = pick(p.levels?.includes('advanced') ? ['luxilon-alu-power-125', 'babolat-rpm-blast-125'] : ['wilson-nxt-16', 'babolat-xcel-16'], 'string-set');
    const g = pick(['wilson-pro-overgrip', 'yonex-super-grap-mix', 'tecnifibre-pro-contact'], 'overgrip');
    if (s && g) {
      const [rc, sc, gc] = cards([p, s, g], locale);
      bundle = { racket: rc, string: sc, grip: gc };
    }
  }

  const offerAvail = p.variants.some((v) => v.stock > 0) ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock';
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${bName} ${name}`,
    sku: p.sku,
    brand: { '@type': 'Brand', name: bName },
    image: p.images.map((i) => `${SITE_URL}${i}`),
    description: p.description[locale],
    category: cat.name[locale],
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'UAH',
      lowPrice: Math.min(...p.variants.map((v) => v.price ?? p.price)),
      highPrice: Math.max(...p.variants.map((v) => v.price ?? p.price)),
      offerCount: p.variants.length,
      availability: offerAvail,
      url: `${SITE_URL}${href(locale, `/product/${p.slug}`)}`,
      seller: { '@type': 'Organization', name: 'TOPSPIN' },
    },
    ...(rm ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: rm.rating, reviewCount: rm.count } } : {}),
    ...(reviews.length ? { review: reviews.slice(0, 5).map((r) => ({ '@type': 'Review', author: { '@type': 'Person', name: r.author }, datePublished: r.createdAt.slice(0, 10), reviewBody: r.text, reviewRating: { '@type': 'Rating', ratingValue: r.rating, bestRating: 5 } })) } : {}),
  };

  const badges = (
    <>
      {p.isNew && <span className="badge badge-new">{d.common.new}</span>}
      {discount > 0 && <span className="badge badge-sale">−{discount}%</span>}
      {p.isHit && <span className="badge badge-hit">{d.common.hit}</span>}
      {p.testDrive && <span className="badge badge-test"><Icon name="racket" size={13} />{d.common.test}</span>}
    </>
  );

  return (
    <div className="pb-24">
      <div className="container-x pt-5 lg:pt-7">
        <Breadcrumbs items={[{ name: d.common.home, url: href(locale, '/') }, { name: cat.name[locale], url: href(locale, `/catalog/${cat.id}`) }, { name: `${bName} ${name}`, url: href(locale, `/product/${p.slug}`) }]} />
      </div>

      <div className="container-x mt-5 grid grid-cols-1 gap-8 lg:mt-7 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <Gallery images={p.images} alt={`${bName} ${name}`} badges={badges} />
        </div>
        <div className="lg:col-span-5">
          <BuyBox p={detail} strings={strings} compareGroup={compareGroup} />
        </div>
      </div>

      {/* description, coach, specs */}
      <div className="container-x mt-20 grid grid-cols-1 gap-12 lg:mt-28 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h2 className="text-h2">{d.product.description}</h2>
          <p className="mt-5 text-[1.1rem] leading-relaxed">{p.description[locale]}</p>
          {p.coachTip && (
            <figure className="mt-8 rounded-[1rem] bg-court p-6 text-milk sm:p-8 on-dark">
              <span className="eyebrow text-ball">{d.product.coachTip}</span>
              <blockquote className="mt-3 font-serif text-[1.35rem] leading-snug italic sm:text-[1.5rem]">«{p.coachTip.text[locale]}»</blockquote>
              <figcaption className="mt-5 flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-full bg-ball font-display text-[1.1rem] font-bold text-graphite">{d.coaches[p.coachTip.coach].name.slice(0, 1)}</span>
                <span><span className="block font-semibold">{d.coaches[p.coachTip.coach].name}</span><span className="block text-[0.9rem] text-milk/70">{d.coaches[p.coachTip.coach].role}</span></span>
              </figcaption>
            </figure>
          )}
          {p.play && (
            <div className="mt-8">
              <h3 className="text-h3">{d.product.playProfile}</h3>
              <dl className="mt-5 grid gap-4">
                {(['power', 'control', 'spin', 'comfort'] as const).map((k) => (
                  <div key={k} className="grid grid-cols-[7.5rem_1fr_2rem] items-center gap-3">
                    <dt className="font-semibold">{d.product[k]}</dt>
                    <dd className="flex gap-1" aria-label={`${p.play![k]} / 10`}>
                      {Array.from({ length: 10 }, (_, i) => <span key={i} className={`h-2.5 flex-1 rounded-sm ${i < p.play![k] ? 'bg-court' : 'bg-milk-300'}`} />)}
                    </dd>
                    <span className="text-right font-bold tabular">{p.play![k]}</span>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
        <div className="lg:col-span-6">
          <h2 className="text-h2">{d.product.specs}</h2>
          <dl className="mt-5 divide-y divide-line rounded-[1rem] bg-paper px-5 sm:px-7">
            {specs.map((r) => (
              <div key={r.key} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] gap-4 py-3.5">
                <dt className="text-ink-soft">
                  {r.hint ? (
                    <details className="group">
                      <summary className="flex cursor-pointer items-center gap-1.5 hover:text-graphite">{r.label}<Icon name="info" size={15} /></summary>
                      <p className="mt-2 text-[0.88rem] leading-snug text-graphite">{r.hint}</p>
                    </details>
                  ) : (
                    r.label
                  )}
                </dt>
                <dd className="font-semibold">{r.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-[0.9rem] text-ink-soft">
            {d.product.sku}: {p.sku} · <Link href={href(locale, `/catalog/${p.category}?brand=${p.brand}`)} className="underline underline-offset-4">{bName}</Link>
          </p>
        </div>
      </div>

      {bundle && (
        <div className="container-x mt-20">
          <Bundle racket={bundle.racket} string={bundle.string} grip={bundle.grip} />
        </div>
      )}

      <div className="container-x mt-20 lg:mt-28">
        <Reviews productId={p.id} reviews={reviews} rating={rm?.rating ?? 0} />
      </div>

      <div className="container-x mt-20 space-y-20 lg:mt-28">
        <Rail items={rel} title={d.product.related} />
        <RecentlyViewed currentId={p.id} />
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </div>
  );
}
