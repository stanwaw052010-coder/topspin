import type { Metadata } from 'next';
import { getDict } from '@/lib/i18n';
import { cards, getProducts } from '@/lib/server/catalog';
import { CartPageView } from '@/components/cart/CartPageView';
import type { Locale } from '@/lib/types';

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: getDict(locale).cart.title, robots: { index: false } };
}

export default async function CartPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const d = getDict(locale);
  const upsell = cards(getProducts().filter((p) => ['wilson-pro-overgrip', 'babolat-custom-damp', 'wilson-championship-extra-duty', 'yonex-super-grap-mix'].includes(p.slug)), locale);
  return (
    <div className="container-x pt-8 pb-24 lg:pt-12">
      <h1 className="text-h1">{d.cart.title}</h1>
      <div className="mt-8 lg:mt-12"><CartPageView upsell={upsell} /></div>
    </div>
  );
}
