import type { Metadata } from 'next';
import { getDict } from '@/lib/i18n';
import { FavoritesView } from '@/components/lists/FavoritesView';
import type { Locale } from '@/lib/types';

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: getDict(locale).favorites.title, robots: { index: false } };
}

export default async function FavoritesPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const d = getDict(locale);
  return (
    <div className="container-x pt-8 pb-24 lg:pt-12">
      <h1 className="text-h1">{d.favorites.title}</h1>
      <div className="mt-8 lg:mt-10"><FavoritesView /></div>
    </div>
  );
}
