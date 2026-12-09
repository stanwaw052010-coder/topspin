import type { MetadataRoute } from 'next';
import { href, SITE_URL } from '@/lib/i18n/config';
import { getProducts } from '@/lib/server/catalog';
import { getPosts } from '@/lib/server/content';
import { navCategories } from '@/lib/data/categories';

export const revalidate = 3600;

const pages: { path: string; priority: number; freq: MetadataRoute.Sitemap[number]['changeFrequency'] }[] = [
  { path: '/', priority: 1, freq: 'daily' },
  { path: '/catalog', priority: 0.9, freq: 'daily' },
  { path: '/stringing', priority: 0.9, freq: 'monthly' },
  { path: '/stringing/book', priority: 0.8, freq: 'monthly' },
  { path: '/racket-finder', priority: 0.8, freq: 'monthly' },
  { path: '/promotions', priority: 0.8, freq: 'weekly' },
  { path: '/clubs', priority: 0.6, freq: 'monthly' },
  { path: '/blog', priority: 0.6, freq: 'weekly' },
  { path: '/about', priority: 0.5, freq: 'yearly' },
  { path: '/contacts', priority: 0.6, freq: 'yearly' },
  { path: '/delivery', priority: 0.5, freq: 'monthly' },
  { path: '/returns', priority: 0.4, freq: 'yearly' },
  { path: '/faq', priority: 0.5, freq: 'monthly' },
  { path: '/privacy', priority: 0.2, freq: 'yearly' },
  { path: '/terms', priority: 0.2, freq: 'yearly' },
];

/** Every indexable URL in both languages, with hreflang alternates. */
export default function sitemap(): MetadataRoute.Sitemap {
  const entry = (path: string, priority: number, changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'], lastModified?: string): MetadataRoute.Sitemap[number] => ({
    url: `${SITE_URL}${href('uk', path)}`,
    lastModified: lastModified ? new Date(lastModified) : new Date(),
    changeFrequency,
    priority,
    alternates: { languages: { uk: `${SITE_URL}${href('uk', path)}`, en: `${SITE_URL}${href('en', path)}` } },
  });
  return [
    ...pages.map((p) => entry(p.path, p.priority, p.freq)),
    ...navCategories.map((c) => entry(`/catalog/${c}`, 0.8, 'daily')),
    ...getProducts().map((p) => entry(`/product/${p.slug}`, 0.7, 'weekly', p.createdAt)),
    ...getPosts().map((p) => entry(`/blog/${p.slug}`, 0.5, 'monthly', p.date)),
  ];
}
