import type { Metadata } from 'next';
import Link from 'next/link';
import { getDict, money } from '@/lib/i18n';
import { href } from '@/lib/i18n/config';
import { alternates } from '@/lib/seo';
import { deliveryCost, deliveryMethods, paymentMethods, FREE_SHIPPING_FROM, onlinePayments } from '@/lib/pricing';
import { isConfigured, paymentGateway } from '@/lib/server/integrations';
import { faq } from '@/lib/content/faq';
import { PageHero } from '@/components/content/PageHero';
import { FaqList } from '@/components/content/Faq';
import { Icon, type IconName } from '@/components/ui/Icon';
import type { Locale } from '@/lib/types';

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const uk = locale === 'uk';
  return {
    title: uk ? 'Доставка і оплата — безкоштовно від 3 000 ₴' : 'Delivery & payment — free from 3,000 ₴',
    description: uk ? 'Нова пошта, Укрпошта, кур’єр по Києву в день замовлення, самовивіз із шоуруму. Оплата карткою, частинами, при отриманні.' : 'Nova Poshta, Ukrposhta, same-day Kyiv courier, showroom pickup. Pay by card, in instalments or on delivery.',
    alternates: alternates(locale, '/delivery'),
  };
}

const dIcon: Record<string, IconName> = { np_branch: 'box', np_locker: 'box', np_courier: 'truck', ukrposhta: 'mail', kyiv_courier: 'bolt', pickup: 'pin' };
const pIcon: Record<string, IconName> = { card: 'card', applepay: 'card', parts: 'percent', cod: 'box', invoice: 'doc', showroom: 'pin' };

export default async function DeliveryPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const d = getDict(locale);
  const c = d.checkout;
  const uk = locale === 'uk';
  const gateway = paymentGateway();
  const partsReady = isConfigured('parts');
  const ready = (m: string) => (m === 'parts' ? partsReady : onlinePayments.includes(m as never) ? !!gateway : true);

  return (
    <>
      <PageHero
        crumbs={[{ name: d.common.home, url: href(locale, '/') }, { name: d.nav.delivery, url: href(locale, '/delivery') }]}
        eyebrow={d.nav.delivery}
        title={uk ? 'Доставка і оплата' : 'Delivery & payment'}
        lead={uk ? 'Відправляємо в день замовлення по всій Україні, а по Києву привеземо вже сьогодні.' : 'We ship across Ukraine on the day you order — and in Kyiv we can deliver today.'}
        aside={
          <div className="rounded-[1rem] bg-ball p-6 text-graphite sm:p-8">
            <p className="font-display text-[3.6rem] leading-none font-bold tracking-[-0.05em] sm:text-[4.5rem]">0 ₴</p>
            <p className="mt-3 text-[1.2rem] font-semibold">{uk ? `Доставка від ${money(FREE_SHIPPING_FROM, locale)} — безкоштовно` : `Free delivery from ${money(FREE_SHIPPING_FROM, locale)}`}</p>
            <p className="mt-1 text-graphite/80">{uk ? 'Будь-яким перевізником, по всій Україні' : 'With any carrier, anywhere in Ukraine'}</p>
          </div>
        }
      />

      <section className="container-x py-16 lg:py-24" aria-labelledby="dl-title">
        <h2 id="dl-title" className="text-h1" data-reveal-lines>{uk ? 'Способи доставки' : 'Delivery options'}</h2>
        <div className="mt-10 overflow-hidden rounded-[1rem] bg-paper">
          <table className="w-full text-left">
            <caption className="sr-only">{uk ? 'Способи доставки, терміни і вартість' : 'Delivery options, timing and cost'}</caption>
            <thead className="hidden bg-milk-200 text-[0.9rem] font-bold tracking-[0.08em] uppercase sm:table-header-group">
              <tr><th scope="col" className="p-4 pl-6">{uk ? 'Спосіб' : 'Method'}</th><th scope="col" className="p-4">{uk ? 'Термін' : 'Timing'}</th><th scope="col" className="p-4 text-right">{uk ? `До ${money(FREE_SHIPPING_FROM, locale)}` : `Under ${money(FREE_SHIPPING_FROM, locale)}`}</th><th scope="col" className="p-4 pr-6 text-right">{uk ? `Від ${money(FREE_SHIPPING_FROM, locale)}` : `From ${money(FREE_SHIPPING_FROM, locale)}`}</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {deliveryMethods.map((m) => {
                const cost = deliveryCost(m, 0) ?? 0;
                return (
                  <tr key={m} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 p-5 sm:table-row sm:p-0">
                    <th scope="row" className="col-span-2 flex items-center gap-3 font-semibold sm:table-cell sm:p-5 sm:pl-6">
                      <span className="inline-flex items-center gap-3"><span className="grid size-10 flex-none place-items-center rounded-full bg-milk-200"><Icon name={dIcon[m]} size={20} /></span>{c.methods[m]}</span>
                    </th>
                    <td className="text-ink-soft sm:p-5">{c.methodHints[m]}</td>
                    <td className="text-right font-semibold tabular sm:p-5">{cost ? money(cost, locale) : d.cart.free}</td>
                    <td className="hidden pr-6 text-right font-semibold text-court sm:table-cell sm:p-5">{d.cart.free}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-4 flex items-start gap-2.5 text-[0.98rem] text-graphite/80"><Icon name="info" size={18} className="mt-0.5 flex-none" />{isConfigured('novaposhta') ? (uk ? 'Точну вартість Нової пошти розраховуємо в кошику за вашим містом.' : 'The exact Nova Poshta price is calculated at checkout for your city.') : (uk ? 'Вартість — орієнтовні тарифи перевізника. Точний розрахунок у кошику з’явиться після підключення API Нової пошти.' : 'Prices are estimated carrier rates. Exact calculation at checkout appears once the Nova Poshta API is connected.')}</p>
      </section>

      <section className="bg-graphite text-milk" aria-labelledby="pay-title">
        <div className="container-x py-20 lg:py-28">
          <h2 id="pay-title" className="text-h1" data-reveal-lines>{uk ? 'Способи оплати' : 'Payment options'}</h2>
          <ul className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {paymentMethods.map((m, i) => (
              <li key={m} className="rounded-[1rem] bg-white/6 p-6 ring-1 ring-white/10" data-reveal style={{ ['--d' as string]: (i % 3) * 70 }}>
                <span className="flex items-center justify-between">
                  <span className="grid size-12 place-items-center rounded-full bg-ball text-graphite"><Icon name={pIcon[m]} size={22} /></span>
                  {!ready(m) && <span className="badge bg-white/10 text-milk"><Icon name="plug" size={13} />{d.common.notConnected}</span>}
                </span>
                <h3 className="mt-6 text-h3">{c.payments[m]}</h3>
                <p className="mt-2 text-milk/80">{c.paymentHints[m]}</p>
              </li>
            ))}
          </ul>
          <p className="mt-8 max-w-3xl text-milk/75">{uk ? 'Ми не зберігаємо дані карток: оплата проходить на захищеній сторінці платіжного сервісу (LiqPay або monobank).' : 'We never store card details: payment happens on the secure page of the payment provider (LiqPay or monobank).'}</p>
        </div>
      </section>

      <section className="container-x grid grid-cols-1 gap-10 py-20 lg:grid-cols-12 lg:py-28" aria-labelledby="dfaq-title">
        <div className="lg:col-span-4">
          <h2 id="dfaq-title" className="text-h1">{d.nav.faq}</h2>
          <Link href={href(locale, '/faq')} className="link-u mt-6 inline-block font-semibold">{uk ? 'Усі питання' : 'All questions'} →</Link>
        </div>
        <div className="lg:col-span-8"><FaqList items={[...faq.delivery, ...faq.payment, faq.order[1]]} locale={locale} /></div>
      </section>
    </>
  );
}
