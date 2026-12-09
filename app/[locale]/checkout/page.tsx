import type { Metadata } from 'next';
import { getDict } from '@/lib/i18n';
import { isConfigured } from '@/lib/server/integrations';
import { CheckoutView } from '@/components/cart/CheckoutView';
import type { Locale } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: getDict(locale).checkout.title, robots: { index: false } };
}

export default async function CheckoutPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const d = getDict(locale);
  return (
    <div className="container-x pt-8 pb-24 lg:pt-12">
      <h1 className="text-h1">{d.checkout.title}</h1>
      <div className="mt-8 lg:mt-12"><CheckoutView npConfigured={isConfigured('novaposhta')} /></div>
    </div>
  );
}
