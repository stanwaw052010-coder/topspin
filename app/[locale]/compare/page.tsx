import type { Metadata } from 'next';
import { getDict } from '@/lib/i18n';
import { CompareView } from '@/components/lists/CompareView';
import type { Locale } from '@/lib/types';

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: getDict(locale).compare.title, robots: { index: false } };
}

export default async function ComparePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const d = getDict(locale);
  return (
    <div className="container-x pt-8 pb-24 lg:pt-12">
      <h1 className="text-h1">{d.compare.title}</h1>
      <div className="mt-8 lg:mt-10"><CompareView /></div>
    </div>
  );
}
