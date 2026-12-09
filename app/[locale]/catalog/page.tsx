import type { Metadata } from 'next';
import { CatalogPage } from '@/components/catalog/CatalogPage';
import { getDict } from '@/lib/i18n';
import { alternates } from '@/lib/seo';
import type { Locale } from '@/lib/types';

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const d = getDict(locale);
  return { title: d.catalog.title, description: d.home.categoriesLead, alternates: alternates(locale, '/catalog') };
}

export default async function Page({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return <CatalogPage locale={locale} category="all" />;
}
