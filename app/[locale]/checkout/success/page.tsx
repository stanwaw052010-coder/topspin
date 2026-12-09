import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { getDict, fmt, money, dateFmt } from '@/lib/i18n';
import { href } from '@/lib/i18n/config';
import { db } from '@/lib/server/db';
import { currentUser } from '@/lib/server/auth';
import { Icon } from '@/components/ui/Icon';
import type { Locale } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: getDict(locale).checkout.successText.split('!')[0], robots: { index: false } };
}

export default async function SuccessPage({ params, searchParams }: { params: Promise<{ locale: Locale }>; searchParams: Promise<{ order?: string }> }) {
  const { locale } = await params;
  const { order: qid } = await searchParams;
  const d = getDict(locale);
  const jar = await cookies();
  const user = await currentUser();
  const last = jar.get('ts_last_order')?.value;
  // only reveal details to the browser that placed the order or to its owner
  const order = db().orders.find((o) => o.id === qid && (o.id === last || (user && o.userId === user.id)));

  return (
    <div className="container-x pt-10 pb-24 lg:pt-16">
      <div className="mx-auto max-w-3xl">
        <div className="pop grid size-16 place-items-center rounded-full bg-ball text-graphite" aria-hidden><Icon name="check" size={30} strokeWidth={2.2} /></div>
        <h1 className="mt-6 text-h1" data-reveal-lines>{order ? fmt(d.checkout.successTitle, { id: order.id }) : d.checkout.successText.split('!')[0] + '!'}</h1>
        <p className="mt-4 max-w-xl text-[1.15rem] leading-relaxed">{d.checkout.successText}</p>

        {order && (
          <section className="mt-10 rounded-[1rem] bg-paper p-5 sm:p-8" aria-label={d.checkout.summary}>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5">
              <div>
                <p className="eyebrow">{dateFmt(order.createdAt, locale)}</p>
                <p className="mt-1 font-display text-h3 font-bold tracking-tight">№ {order.id}</p>
              </div>
              <span className="badge bg-court-100 text-court-800">{d.checkout.status}: {d.orderStatus[order.status]}</span>
            </div>
            <ul className="divide-y divide-line">
              {order.lines.map((l, i) => (
                <li key={i} className="flex items-center gap-4 py-4">
                  <span className="relative size-16 flex-none rounded-lg bg-milk">{l.image && <Image src={l.image} alt="" fill sizes="64px" className="object-contain p-1.5" />}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{l.name}</span>
                    <span className="block text-[0.95rem] text-ink-soft">
                      {[l.variantLabel, `× ${l.qty}`, l.stringing ? fmt(d.cart.stringingLine, { string: l.stringing.stringName ?? '—', tension: l.stringing.tension }) : ''].filter(Boolean).join(' · ')}
                    </span>
                  </span>
                  <span className="font-semibold tabular">{money((l.price + (l.stringing?.stringPrice ?? 0)) * l.qty, locale)}</span>
                </li>
              ))}
            </ul>
            <dl className="space-y-2 border-t border-line pt-5 text-[1.02rem]">
              <Row k={d.cart.subtotal} v={money(order.subtotal, locale)} />
              {order.discount > 0 && <Row k={d.cart.discount} v={`− ${money(order.discount, locale)}`} />}
              {order.bonusUsed > 0 && <Row k={d.cart.bonusUse} v={`− ${money(order.bonusUsed, locale)}`} />}
              {order.delivery && <Row k={`${d.cart.delivery} · ${d.checkout.methods[order.delivery.method]}`} v={order.delivery.cost ? money(order.delivery.cost, locale) : order.delivery.method === 'pickup' || order.subtotal >= 3000 ? d.cart.free : d.cart.deliveryCalc} />}
              <div className="flex items-baseline justify-between pt-2 font-display text-h3 font-bold tracking-tight"><dt>{d.cart.total}</dt><dd className="tabular">{money(order.total, locale)}</dd></div>
              {order.bonusEarned > 0 && <p className="text-[0.95rem] font-semibold text-court">{fmt(d.cart.bonusEarn, { n: order.bonusEarned })}</p>}
            </dl>
          </section>
        )}

        <section className="mt-12">
          <h2 className="text-h2">{d.checkout.successNext}</h2>
          <ol className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {d.checkout.successSteps.map((s, i) => (
              <li key={i} className="rounded-[1rem] border border-line p-5" data-reveal style={{ ['--i' as string]: i }}>
                <span className="font-display text-[2.4rem] leading-none text-court tabular">0{i + 1}</span>
                <p className="mt-3">{s}</p>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-ink-soft">{d.checkout.successAccount}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={href(locale, '/account')} className="btn btn-dark">{d.account.title}</Link>
            <Link href={href(locale, '/catalog')} className="btn btn-outline">{d.cart.continue}</Link>
          </div>
        </section>
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4"><dt className="text-ink-soft">{k}</dt><dd className="font-semibold tabular">{v}</dd></div>
  );
}
