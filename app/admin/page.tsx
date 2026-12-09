import Link from 'next/link';
import { db } from '@/lib/server/db';
import { can, requireStaff } from '@/lib/server/auth';
import { getProducts } from '@/lib/server/catalog';
import { integrations } from '@/lib/server/integrations';
import { lastSync } from '@/lib/server/integrations/bas';
import { kyivNow } from '@/lib/server/bookings';
import { getDict, plural } from '@/lib/i18n';
import { Card, Empty, NoAccess, PageHead, Pill, Stat, fmtDate, uah } from '@/components/admin/ui';

export const metadata = { title: 'Огляд' };

export default async function Dashboard() {
  const u = await requireStaff();
  if (!u) return <NoAccess />;
  const d = db();
  const t = getDict('uk');
  const today = kyivNow().date;
  const since = new Date(Date.now() - 7 * 864e5).toISOString();
  const live = d.orders.filter((o) => o.status !== 'cancelled');
  const week = live.filter((o) => o.createdAt >= since);
  const revenue = week.reduce((s, o) => s + o.total, 0);
  const todayBookings = d.bookings.filter((b) => b.date === today && b.status !== 'cancelled');
  const products = getProducts({ includeHidden: true });
  const low = products.flatMap((p) => p.variants.filter((v) => v.stock > 0 && v.stock <= 2).map((v) => ({ p, v })));
  const out = products.filter((p) => p.type !== 'gift-card' && p.variants.every((v) => v.stock === 0));
  const ints = integrations();
  const sync = lastSync();
  const sales = can.orders(u.role);
  const content = can.catalog(u.role);

  return (
    <div className="space-y-8">
      <PageHead title={`Вітаємо, ${u.name.split(' ')[0]}`} lead={new Date().toLocaleDateString('uk-UA', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Kyiv' })} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {sales && <Stat tone="ball" icon="box" label="Нові замовлення" value={d.orders.filter((o) => o.status === 'new').length} hint="чекають підтвердження" href="/admin/orders?status=new" />}
        {sales && <Stat icon="card" label="Виручка за 7 днів" value={uah(revenue)} hint={`${week.length} замовлень, без скасованих`} />}
        {sales && <Stat tone="court" icon="strings" label="Перетяжка сьогодні" value={todayBookings.reduce((s, b) => s + b.rackets, 0)} hint={`ракеток у ${todayBookings.length} записах`} href="/admin/bookings" />}
        {sales && <Stat icon="chat" label="Нові заявки" value={d.leads.filter((l) => l.status === 'new').length} hint="клуби, тренери, повернення" href="/admin/leads" />}
        {content && <Stat icon="star" label="Відгуки на модерації" value={d.reviews.filter((r) => r.status === 'pending').length} href="/admin/reviews" tone={sales ? 'white' : 'ball'} />}
        {content && <Stat icon="tag" label="Немає в наявності" value={out.length} hint={`ще ${low.length} ${plural(low.length, 'uk', { uk: ['варіант закінчується', 'варіанти закінчуються', 'варіантів закінчуються'], en: ['', ''] })}`} href="/admin/products?stock=out" />}
        {content && !sales && <Stat icon="doc" label="Статті в блозі" value={d.posts.filter((p) => p.published).length} hint={`${d.posts.filter((p) => !p.published).length} чернеток`} href="/admin/blog" />}
        {content && !sales && <Stat icon="image" label="Активні банери" value={d.banners.filter((b) => b.active).length} href="/admin/banners" tone="court" />}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {sales && (
          <Card title="Останні замовлення" className="xl:col-span-2" aside={<Link href="/admin/orders" className="link-u font-semibold">Усі →</Link>}>
            {d.orders.length ? (
              <div className="-mx-2 overflow-x-auto">
                <table className="w-full min-w-[36rem] text-left text-[0.98rem]">
                  <tbody className="divide-y divide-line">
                    {d.orders.slice(0, 8).map((o) => (
                      <tr key={o.id}>
                        <td className="px-2 py-3"><Link href={`/admin/orders/${o.id}`} className="font-semibold text-court hover:underline">№{o.id}</Link></td>
                        <td className="px-2 py-3">{o.customer.name}</td>
                        <td className="px-2 py-3 text-ink-soft">{fmtDate(o.createdAt)}</td>
                        <td className="px-2 py-3 text-right font-semibold tabular">{uah(o.total)}</td>
                        <td className="px-2 py-3 text-right"><Pill status={o.status}>{t.orderStatus[o.status]}</Pill></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <Empty text="Замовлень ще немає." />}
          </Card>
        )}
        {sales && (
          <Card title="Перетяжка на сьогодні" aside={<Link href="/admin/bookings" className="link-u font-semibold">Розклад →</Link>}>
            {todayBookings.length ? (
              <ul className="divide-y divide-line">
                {todayBookings.sort((a, b) => a.time.localeCompare(b.time)).map((b) => (
                  <li key={b.id} className="flex items-center justify-between gap-3 py-3">
                    <span><span className="font-display text-[1.2rem] font-bold tabular">{b.time}</span> <span className="ml-2">{b.customer.name}</span><span className="block text-[0.92rem] text-ink-soft">{b.rackets} × {b.stringName ?? 'своя струна'}{b.express ? ' · експрес' : ''}</span></span>
                    <Pill status={b.status}>{t.bookingStatus[b.status]}</Pill>
                  </li>
                ))}
              </ul>
            ) : <Empty text="Записів на сьогодні немає." />}
          </Card>
        )}
        {content && (
          <Card title="Закінчуються" className={sales ? '' : 'xl:col-span-2'} aside={<Link href="/admin/products?stock=low" className="link-u font-semibold">Усі →</Link>}>
            {low.length ? (
              <ul className="divide-y divide-line">
                {low.slice(0, 8).map(({ p, v }) => (
                  <li key={v.id} className="flex items-center justify-between gap-3 py-2.5">
                    <Link href={`/admin/products/${p.id}`} className="hover:underline">{p.name} <span className="text-ink-soft">{v.grip ?? v.size ?? ''}</span></Link>
                    <span className="rounded-full bg-clay-100 px-2.5 py-0.5 text-[0.88rem] font-semibold text-clay-700 tabular">{v.stock} шт.</span>
                  </li>
                ))}
              </ul>
            ) : <Empty text="Усе в наявності з запасом." />}
          </Card>
        )}
        <Card title="Інтеграції" aside={can.integrations(u.role) ? <Link href="/admin/integrations" className="link-u font-semibold">Деталі →</Link> : undefined}>
          <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 xl:grid-cols-1">
            {ints.map((i) => (
              <li key={i.id} className="flex items-center justify-between gap-2 text-[0.98rem]">
                <span>{i.name}</span>
                <Pill status={i.configured ? 'sent' : 'skipped'}>{i.configured ? 'підключено' : 'не підключено'}</Pill>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[0.95rem] text-ink-soft">BAS/1С: {sync ? `${sync.ok ? 'остання синхронізація' : 'помилка'} ${fmtDate(sync.at)}` : 'синхронізацій ще не було'}</p>
        </Card>
      </div>
    </div>
  );
}
