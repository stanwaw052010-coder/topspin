import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CatalogPage } from '@/components/catalog/CatalogPage';
import { categories, categoryMap } from '@/lib/data/categories';
import { locales } from '@/lib/i18n/config';
import { alternates } from '@/lib/seo';
import type { CategoryId, Locale } from '@/lib/types';

export const revalidate = 300;
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) => categories.map((c) => ({ locale, category: c.id })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale; category: string }> }): Promise<Metadata> {
  const { locale, category } = await params;
  const c = categoryMap[category as CategoryId];
  if (!c) return {};
  const title = locale === 'uk' ? `${c.name.uk} — купити в Києві` : `${c.name.en} — buy in Kyiv`;
  return { title, description: c.intro[locale], alternates: alternates(locale, `/catalog/${c.id}`), openGraph: { title, description: c.intro[locale], images: [{ url: c.cover, width: 1200, height: 1200 }] } };
}

export default async function Page({ params }: { params: Promise<{ locale: Locale; category: string }> }) {
  const { locale, category } = await params;
  if (!categoryMap[category as CategoryId]) notFound();
  return <CatalogPage locale={locale} category={category as CategoryId} />;
}
