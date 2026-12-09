import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { getDict, fmt, money, dateFmt } from '@/lib/i18n';
import { href } from '@/lib/i18n/config';
import { db, type Order, type Booking } from '@/lib/server/db';
import { currentUser, staffRoles } from '@/lib/server/auth';
import { getProductById, brandName } from '@/lib/server/catalog';
import { productName, variantLabel } from '@/lib/catalog/cards';
import { isConfigured } from '@/lib/server/integrations';
import { Icon, type IconName } from '@/components/ui/Icon';
import { AuthForms, CoachApply, LogoutButton, PrefsForm, ProfileForm, RepeatOrder } from '@/components/account/AccountClient';
import { CASHBACK, MAX_BONUS_SHARE } from '@/lib/pricing';
import type { CartLine } from '@/store/cart';
import type { Locale } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: getDict(locale).account.title, robots: { index: false } };
}

type Tab = 'orders' | 'bookings' | 'bonuses' | 'notifications' | 'profile';
const tabs: { id: Tab; icon: IconName }[] = [
  { id: 'orders', icon: 'box' },
  { id: 'bookings', icon: 'strings' },
  { id: 'bonuses', icon: 'gift' },
  { id: 'notifications', icon: 'bell' },
  { id: 'profile', icon: 'user' },
];

export default async function AccountPage({ params, searchParams }: { params: Promise<{ locale: Locale }>; searchParams: Promise<{ tab?: string; next?: string }> }) {
  const { locale } = await params;
  const sp = await searchParams;
  const d = getDict(locale);
  const a = d.account;
  const uk = locale === 'uk';
  const user = await currentUser();

  if (!user) {
    return (
      <div className="relative overflow-hidden bg-court text-milk">
        <span className="strings-bg absolute inset-0 opacity-50" aria-hidden />
        <div className="container-x relative grid grid-cols-1 gap-10 py-12 lg:grid-cols-12 lg:gap-16 lg:py-20">
          <div className="order-2 lg:order-1 lg:col-span-6">
            <p className="eyebrow text-ball">TOPSPIN</p>
            <h1 className="mt-3 text-display" data-reveal-lines>{a.title}</h1>
            <ul className="mt-10 space-y-5">
              {a.perks.map((p, i) => (
                <li key={p} className="flex items-start gap-4 border-t border-white/15 pt-5" data-reveal style={{ ['--d' as string]: i * 80 }}>
                  <span className="grid size-10 flex-none place-items-center rounded-full bg-ball text-graphite"><Icon name={(['percent', 'list', 'medal', 'bolt'] as IconName[])[i]} size={20} /></span>
                  <span className="pt-1.5 text-[1.2rem] leading-snug font-semibold">{p}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="order-1 text-graphite lg:order-2 lg:col-span-5 lg:col-start-8">
            <AuthForms next={sp.next} />
          </div>
        </div>
      </div>
    );
  }

  const data = db();
  const tab: Tab = tabs.some((t) => t.id === sp.tab) ? (sp.tab as Tab) : 'orders';
  const orders = data.orders.filter((o) => o.userId === user.id);
  const bookings = data.bookings.filter((b) => b.userId === user.id);
  const bonusTx = data.bonusTx.filter((t) => t.userId === user.id);
  const coachPending = data.leads.some((l) => l.kind === 'coach' && l.userId === user.id && l.status !== 'done');
  const isStaff = staffRoles.includes(user.role);
  const pub = { name: user.name, email: user.email, phone: user.phone ?? '', city: user.city ?? '' };
  const counts: Partial<Record<Tab, number>> = { orders: orders.length, bookings: bookings.length };

  return (
    <div className="container-x pt-8 pb-24 lg:pt-12">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow">{a.title}</p>
          <h1 className="mt-2 text-h1">{fmt(a.welcome, { name: user.name.split(' ')[0] })}</h1>
          {user.role === 'coach' && <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-court px-3.5 py-1.5 text-[0.92rem] font-semibold text-milk"><Icon name="medal" size={16} />{a.coach} · −10%</p>}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {isStaff && <Link href="/admin" className="btn btn-court"><Icon name="dashboard" size={20} />{uk ? 'Адмін-панель' : 'Admin panel'}</Link>}
          <Link href={href(locale, '/account?tab=bonuses')} className="flex items-center gap-3 rounded-[0.9rem] bg-ball px-5 py-3 text-graphite">
            <Icon name="gift" size={22} />
            <span><span className="block text-[0.82rem] font-bold tracking-[0.1em] uppercase">{a.balance}</span><span className="font-display text-[1.6rem] leading-none font-bold tabular">{user.bonus}</span> <span className="font-semibold">{uk ? 'балів' : 'points'}</span></span>
          </Link>
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:mt-14 lg:grid-cols-12">
        <nav aria-label={a.title} className="lg:col-span-3">
          <ul className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 lg:sticky lg:top-[9rem] lg:mx-0 lg:flex-col lg:gap-1 lg:px-0">
            {tabs.map((t) => (
              <li key={t.id} className="flex-none">
                <Link href={href(locale, `/account?tab=${t.id}`)} aria-current={tab === t.id ? 'page' : undefined} className={`flex items-center gap-3 rounded-[0.7rem] px-4 py-3 font-semibold transition-colors ${tab === t.id ? 'bg-graphite text-milk' : 'bg-paper hover:bg-milk-200 lg:bg-transparent'}`}>
                  <Icon name={t.icon} size={20} />
                  {t.id === 'notifications' ? (uk ? 'Сповіщення' : 'Notifications') : a[t.id]}
                  {counts[t.id] ? <span className={`ml-auto rounded-full px-2 text-[0.82rem] tabular ${tab === t.id ? 'bg-ball text-graphite' : 'bg-milk-200'}`}>{counts[t.id]}</span> : null}
                </Link>
              </li>
            ))}
            <li className="hidden pt-4 lg:block"><LogoutButton className="flex items-center gap-3 px-4 py-3 font-semibold text-ink-soft hover:text-graphite" /></li>
          </ul>
        </nav>

        <section className="lg:col-span-9" aria-label={tab}>
          {tab === 'orders' && <Orders orders={orders} locale={locale} />}
          {tab === 'bookings' && <Bookings bookings={bookings} locale={locale} />}
          {tab === 'bonuses' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Stat v={String(user.bonus)} l={a.balance} accent />
                <Stat v={`${Math.round(CASHBACK * 100)}%`} l={uk ? 'кешбек з кожної покупки' : 'cashback on every order'} />
                <Stat v={`${Math.round(MAX_BONUS_SHARE * 100)}%`} l={uk ? 'замовлення можна оплатити балами' : 'of an order payable with points'} />
              </div>
              <p className="text-[1.05rem] text-graphite/80">{a.balanceHint}</p>
              <div>
                <h2 className="text-h3">{a.bonusHistory}</h2>
                {bonusTx.length ? (
                  <ul className="mt-4 divide-y divide-line rounded-[1rem] bg-paper">
                    {bonusTx.map((t) => (
                      <li key={t.id} className="flex items-center justify-between gap-4 p-4">
                        <span><span className="block font-semibold">{t.reason}</span><span className="text-[0.92rem] text-ink-soft">{dateFmt(t.createdAt, locale)}</span></span>
                        <span className={`font-display text-[1.3rem] font-bold tabular ${t.amount > 0 ? 'text-court' : 'text-clay-700'}`}>{t.amount > 0 ? '+' : ''}{t.amount}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <Empty icon="gift" text={uk ? 'Бали з’являться після першого виконаного замовлення.' : 'Points appear after your first completed order.'} cta={{ to: href(locale, '/catalog'), label: d.cart.toCatalog }} />
                )}
              </div>
            </div>
          )}
          {tab === 'notifications' && (
            <div className="space-y-10">
              <div>
                <h2 className="text-h3">{uk ? 'Останні події' : 'Recent updates'}</h2>
                <Feed orders={orders} bookings={bookings} locale={locale} />
              </div>
              <div>
                <h2 className="text-h3">{uk ? 'Як повідомляти' : 'How to notify you'}</h2>
                <div className="mt-4"><PrefsForm prefs={user.prefs ?? { email: true, telegram: false, promo: false }} telegramReady={isConfigured('telegram')} emailReady={isConfigured('email')} /></div>
              </div>
            </div>
          )}
          {tab === 'profile' && (
            <div className="space-y-12">
              <div className="rounded-[1rem] bg-paper p-6 sm:p-8"><ProfileForm user={pub} /></div>
              <div>
                <h2 className="text-h3">{a.coach}</h2>
                {user.role === 'coach' ? (
                  <p className="mt-3 text-[1.05rem]">{a.coachHint}</p>
                ) : (
                  <>
                    <p className="mt-3 max-w-2xl text-[1.05rem] text-graphite/80">{uk ? 'Тренерські ціни −10% на весь каталог і пріоритетна перетяжка для тренерів, клубів і шкіл.' : 'Coach prices at −10% across the catalogue and priority stringing for coaches, clubs and schools.'}</p>
                    <div className="mt-5"><CoachApply user={pub} pending={coachPending} /></div>
                  </>
                )}
              </div>
              <LogoutButton className="btn btn-outline lg:hidden" />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function Stat({ v, l, accent }: { v: string; l: string; accent?: boolean }) {
  return (
    <div className={`rounded-[1rem] p-5 ${accent ? 'bg-graphite text-milk' : 'bg-paper'}`}>
      <p className={`font-display text-[2.4rem] leading-none font-bold tracking-tight tabular ${accent ? 'text-ball' : ''}`}>{v}</p>
      <p className={`mt-2 ${accent ? 'text-milk/80' : 'text-ink-soft'}`}>{l}</p>
    </div>
  );
}

function Empty({ icon, text, cta }: { icon: IconName; text: string; cta?: { to: string; label: string } }) {
  return (
    <div className="mt-4 flex flex-col items-start gap-4 rounded-[1rem] border-[1.5px] border-dashed border-line p-8">
      <span className="grid size-12 place-items-center rounded-full bg-milk-200"><Icon name={icon} /></span>
      <p className="text-[1.1rem]">{text}</p>
      {cta && <Link href={cta.to} className="btn btn-dark">{cta.label}</Link>}
    </div>
  );
}

const statusTone = (s: string) => (s === 'cancelled' ? 'bg-clay-100 text-clay-700' : s === 'completed' || s === 'collected' ? 'bg-milk-200 text-graphite' : s === 'ready' || s === 'shipped' ? 'bg-ball text-graphite' : 'bg-court-100 text-court-800');

function Orders({ orders, locale }: { orders: Order[]; locale: Locale }) {
  const d = getDict(locale);
  if (!orders.length) return <Empty icon="box" text={d.account.noOrders} cta={{ to: href(locale, '/catalog'), label: d.cart.toCatalog }} />;
  return (
    <ul className="space-y-4">
      {orders.map((o) => {
        const repeat: Omit<CartLine, 'key'>[] = [];
        for (const l of o.lines) {
          const p = getProductById(l.productId);
          const v = p?.variants.find((x) => x.id === l.variantId);
          if (!p || !v || v.stock <= 0 || p.hidden || p.type === 'gift-card') continue;
          const s = l.stringing?.stringId ? getProductById(l.stringing.stringId) : undefined;
          repeat.push({
            productId: p.id,
            variantId: v.id,
            qty: Math.min(l.qty, v.stock),
            stringing: l.stringing ? { stringId: s?.id ?? '', tension: l.stringing.tension, stringName: s ? `${brandName(s.brand)} ${s.name}` : l.stringing.stringName, stringPrice: s?.price ?? 0 } : undefined,
            snap: { name: productName(p, locale), brand: brandName(p.brand), slug: p.slug, image: p.images[0], label: variantLabel(v, p, locale), price: v.price ?? p.price, type: p.type, maxQty: v.stock },
          });
        }
        return (
          <li key={o.id} className="rounded-[1rem] bg-paper">
            <details className="faq group">
              <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-6 gap-y-3 p-5 sm:p-6 [&::-webkit-details-marker]:hidden">
                <span className="min-w-[9rem]">
                  <span className="block font-display text-[1.25rem] font-bold tracking-tight">№ {o.id}</span>
                  <span className="text-[0.95rem] text-ink-soft">{dateFmt(o.createdAt, locale)}</span>
                </span>
                <span className={`badge ${statusTone(o.status)}`}>{d.orderStatus[o.status]}</span>
                <span className="flex -space-x-3">
                  {o.lines.slice(0, 4).map((l, i) => (
                    <span key={i} className="relative size-11 rounded-full bg-milk ring-2 ring-paper">{l.image && <Image src={l.image} alt="" fill sizes="44px" className="object-contain p-1" />}</span>
                  ))}
                </span>
                <span className="ml-auto font-display text-[1.3rem] font-bold tabular">{money(o.total, locale)}</span>
                <Icon name="chevronDown" size={20} className="transition-transform duration-300 group-open:rotate-180" />
              </summary>
              <div className="border-t border-line p-5 sm:p-6">
                <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                  <ul className="space-y-3">
                    {o.lines.map((l, i) => (
                      <li key={i} className="flex justify-between gap-4">
                        <span><span className="font-semibold">{l.name}</span><span className="block text-[0.92rem] text-ink-soft">{[l.variantLabel, `× ${l.qty}`, l.stringing ? `${l.stringing.stringName ?? ''} ${l.stringing.tension} ${d.product.kg}` : ''].filter(Boolean).join(' · ')}</span></span>
                        <span className="font-semibold tabular">{money((l.price + (l.stringing?.stringPrice ?? 0)) * l.qty, locale)}</span>
                      </li>
                    ))}
                    {o.delivery && <li className="flex justify-between gap-4 border-t border-line pt-3 text-ink-soft"><span>{d.checkout.methods[o.delivery.method]}{o.delivery.city ? `, ${o.delivery.city}` : ''}{o.delivery.branch ? `, ${o.delivery.branch}` : ''}</span><span className="tabular">{o.delivery.cost ? money(o.delivery.cost, locale) : d.cart.free}</span></li>}
                    {o.ttn && <li className="text-[0.95rem]">ТТН: <b className="tabular">{o.ttn}</b> · <a className="text-court underline" href={`https://novaposhta.ua/tracking/?cargo_number=${o.ttn}`} target="_blank" rel="noopener noreferrer">{locale === 'uk' ? 'відстежити' : 'track'}</a></li>}
                  </ul>
                  <ol className="relative space-y-4 border-l-2 border-line pl-5">
                    {[...o.history].reverse().map((h, i) => (
                      <li key={i} className="relative">
                        <span className={`absolute top-1.5 -left-[1.66rem] size-3 rounded-full ring-4 ring-paper ${i === 0 ? 'bg-court' : 'bg-milk-300'}`} />
                        <span className="block font-semibold">{d.orderStatus[h.status]}</span>
                        <span className="text-[0.92rem] text-ink-soft">{dateFmt(h.at, locale, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</span>
                        {h.note && <span className="block text-[0.95rem]">{h.note}</span>}
                      </li>
                    ))}
                  </ol>
                </div>
                {repeat.length > 0 && <div className="mt-6"><RepeatOrder lines={repeat} /></div>}
              </div>
            </details>
          </li>
        );
      })}
    </ul>
  );
}

function Bookings({ bookings, locale }: { bookings: Booking[]; locale: Locale }) {
  const d = getDict(locale);
  const f = d.stringing.form;
  if (!bookings.length) return <Empty icon="strings" text={d.account.noBookings} cta={{ to: href(locale, '/stringing/book'), label: d.nav.stringingCta }} />;
  return (
    <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {bookings.map((b) => (
        <li key={b.id} className="rounded-[1rem] bg-paper p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <span>
              <span className="block font-display text-[1.25rem] font-bold tracking-tight">№ {b.id}</span>
              <span className="text-[0.95rem] text-ink-soft">{b.handover === 'novaposhta' ? f.novaposhta : `${dateFmt(b.date, locale, { day: 'numeric', month: 'long' })}, ${b.time}`}</span>
            </span>
            <span className={`badge ${statusTone(b.status)}`}>{d.bookingStatus[b.status]}</span>
          </div>
          <dl className="mt-4 space-y-1.5 text-[0.98rem]">
            <div className="flex justify-between gap-4"><dt className="text-ink-soft">{f.racket}</dt><dd className="text-right font-semibold">{b.rackets} × {b.racketModel || '—'}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-ink-soft">{f.string}</dt><dd className="text-right font-semibold">{b.stringName ?? f.ownString}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-ink-soft">{f.tension}</dt><dd className="text-right font-semibold">{b.tension ? `${b.tension.mains}/${b.tension.crosses} ${d.product.kg}` : f.tensionAdvice}</dd></div>
            <div className="flex justify-between gap-4 border-t border-line pt-2"><dt className="text-ink-soft">{f.total}</dt><dd className="font-semibold tabular">{money(b.price ?? 0, locale)}{b.express ? ' · ⚡' : ''}</dd></div>
          </dl>
        </li>
      ))}
    </ul>
  );
}

function Feed({ orders, bookings, locale }: { orders: Order[]; bookings: Booking[]; locale: Locale }) {
  const d = getDict(locale);
  const uk = locale === 'uk';
  const events = [
    ...orders.flatMap((o) => o.history.map((h) => ({ at: h.at, icon: 'box' as IconName, text: `${uk ? 'Замовлення' : 'Order'} №${o.id} — ${d.orderStatus[h.status]}`, to: href(locale, '/account?tab=orders') }))),
    ...bookings.map((b) => ({ at: b.createdAt, icon: 'strings' as IconName, text: `${uk ? 'Перетяжка' : 'Stringing'} №${b.id} — ${d.bookingStatus[b.status]}`, to: href(locale, '/account?tab=bookings') })),
  ]
    .sort((x, y) => y.at.localeCompare(x.at))
    .slice(0, 20);
  if (!events.length) return <Empty icon="bell" text={uk ? 'Тут з’являтимуться зміни статусів замовлень і перетяжок.' : 'Order and stringing status changes will appear here.'} />;
  return (
    <ul className="mt-4 divide-y divide-line rounded-[1rem] bg-paper">
      {events.map((e, i) => (
        <li key={i}>
          <Link href={e.to} className="flex items-center gap-4 p-4 hover:bg-milk-200/50">
            <span className="grid size-10 flex-none place-items-center rounded-full bg-court-50 text-court"><Icon name={e.icon} size={20} /></span>
            <span className="flex-1 font-semibold">{e.text}</span>
            <span className="text-[0.92rem] whitespace-nowrap text-ink-soft">{dateFmt(e.at, locale, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
