import { db } from '@/lib/server/db';
import { can, requireStaff } from '@/lib/server/auth';
import { kyivNow, MACHINES } from '@/lib/server/bookings';
import { getDict } from '@/lib/i18n';
import { updateBooking } from '../actions';
import { ActionForm, AutoSelect } from '@/components/admin/forms';
import { Empty, NoAccess, PageHead, Tabs, uah } from '@/components/admin/ui';

export const metadata = { title: 'Перетяжка' };

export default async function Bookings({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const u = await requireStaff(can.orders);
  if (!u) return <NoAccess />;
  const { view = 'active' } = await searchParams;
  const t = getDict('uk');
  const today = kyivNow().date;
  const all = db().bookings;
  const list = all
    .filter((b) => (view === 'today' ? b.date === today && b.status !== 'cancelled' : view === 'active' ? !['collected', 'cancelled'].includes(b.status) : true))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const byDate = list.reduce<Record<string, typeof list>>((m, b) => ((m[b.date] ||= []).push(b), m), {});
  const opts = (Object.keys(t.bookingStatus) as (keyof typeof t.bookingStatus)[]).map((s) => ({ value: s, label: t.bookingStatus[s] }));

  return (
    <div className="space-y-6">
      <PageHead title="Перетяжка" lead={`${MACHINES} верстати. Експрес займає два місця в слоті. Статус «Готово» надсилає клієнту лист, якщо підключено email; інакше зателефонуйте.`} />
      <Tabs active={view} items={[
        { key: 'active', label: 'Активні', href: '/admin/bookings', count: all.filter((b) => !['collected', 'cancelled'].includes(b.status)).length },
        { key: 'today', label: 'Сьогодні', href: '/admin/bookings?view=today', count: all.filter((b) => b.date === today && b.status !== 'cancelled').length },
        { key: 'all', label: 'Усі', href: '/admin/bookings?view=all', count: all.length },
      ]} />
      {Object.keys(byDate).length ? (
        Object.entries(byDate).map(([date, items]) => {
          const load = items.filter((b) => b.status !== 'cancelled').reduce((s, b) => s + (b.express ? 2 : 1), 0);
          return (
            <section key={date} className="overflow-hidden rounded-[1rem] bg-white">
              <h2 className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line px-5 py-4">
                <span className="text-[1.2rem] font-bold capitalize">{new Date(date + 'T12:00:00').toLocaleDateString('uk-UA', { weekday: 'long', day: 'numeric', month: 'long' })}{date === today && <span className="ml-2 rounded-full bg-ball px-2 py-0.5 text-[0.85rem] normal-case">сьогодні</span>}</span>
                <span className="text-[0.95rem] text-ink-soft">{items.reduce((s, b) => s + b.rackets, 0)} ракеток · {load} місць зайнято</span>
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[60rem] text-left text-[0.98rem]">
                  <tbody className="divide-y divide-line">
                    {items.map((b) => (
                      <tr key={b.id} className={b.status === 'cancelled' ? 'opacity-55' : ''}>
                        <td className="w-24 px-5 py-3"><span className="font-display text-[1.25rem] font-bold tabular">{b.handover === 'novaposhta' ? 'НП' : b.time}</span><span className="block text-[0.85rem] text-ink-soft">S{b.id}</span></td>
                        <td className="px-3 py-3">{b.customer.name}<a href={`tel:${b.customer.phone}`} className="block text-[0.92rem] text-ink-soft hover:underline">{b.customer.phone}</a></td>
                        <td className="px-3 py-3">{b.rackets} × {b.racketModel || 'ракетка'}<span className="block text-[0.92rem] text-ink-soft">{b.stringName ?? 'своя струна'}{b.tension ? ` · ${b.tension.mains}${b.tension.crosses !== b.tension.mains ? `/${b.tension.crosses}` : ''} кг` : ' · натяг підкаже стрингер'}</span></td>
                        <td className="px-3 py-3">{b.express && <span className="rounded bg-ball px-1.5 text-[0.85rem] font-semibold">експрес</span>} {b.handover === 'novaposhta' && <span className="rounded bg-court-100 px-1.5 text-[0.85rem] font-semibold text-court-800">Нова пошта</span>}{b.comment && <span className="block max-w-xs text-[0.92rem] text-ink-soft">«{b.comment}»</span>}</td>
                        <td className="px-3 py-3 font-semibold tabular">{uah(b.price)}</td>
                        <td className="w-56 px-5 py-3">
                          <ActionForm action={updateBooking}>
                            <input type="hidden" name="id" value={b.id} />
                            <AutoSelect name="status" defaultValue={b.status} options={opts} label={`Статус запису S${b.id}`} />
                          </ActionForm>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          );
        })
      ) : <Empty text="Записів немає." />}
    </div>
  );
}
