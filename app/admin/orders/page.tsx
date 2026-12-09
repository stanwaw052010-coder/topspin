import Link from 'next/link';
import { db, type OrderStatus } from '@/lib/server/db';
import { can, requireStaff } from '@/lib/server/auth';
import { getDict } from '@/lib/i18n';
import { Empty, NoAccess, PageHead, Pill, Tabs, fmtDate, uah } from '@/components/admin/ui';

export const metadata = { title: 'Замовлення' };
const statuses: OrderStatus[] = ['new', 'confirmed', 'awaiting_payment', 'paid', 'stringing', 'shipped', 'ready', 'completed', 'cancelled'];

export default async function Orders({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const u = await requireStaff(can.orders);
  if (!u) return <NoAccess />;
  const { status = 'all', q = '' } = await searchParams;
  const t = getDict('uk');
  const all = db().orders;
  const needle = q.trim().toLowerCase();
  const digits = needle.replace(/\D/g, '');
  const list = all
    .filter((o) => status === 'all' || o.status === status)
    .filter((o) => !needle || o.id.includes(needle) || o.customer.name.toLowerCase().includes(needle) || (o.customer.email ?? '').toLowerCase().includes(needle) || (digits.length >= 4 && o.customer.phone.replace(/\D/g, '').includes(digits)) || (o.ttn ?? '').includes(digits || '§'));
  const qs = (s: string) => `/admin/orders?${new URLSearchParams({ ...(s !== 'all' ? { status: s } : {}), ...(q ? { q } : {}) })}`;

  return (
    <div className="space-y-6">
      <PageHead
        title="Замовлення"
        lead="Зміна статусу записується в історію, видна клієнту в кабінеті й надсилається йому листом, якщо підключено email."
        actions={<a href={`/admin/orders/export${status !== 'all' ? `?status=${status}` : ''}`} className="btn btn-outline btn-sm">Експорт CSV</a>}
      />
      <form className="flex max-w-xl gap-2" role="search">
        {status !== 'all' && <input type="hidden" name="status" value={status} />}
        <label className="flex-1"><span className="sr-only">Пошук</span><input name="q" defaultValue={q} placeholder="Номер, ім’я, телефон, email або ТТН" className="field" /></label>
        <button className="btn btn-dark">Знайти</button>
      </form>
      <Tabs active={status} items={[{ key: 'all', label: 'Усі', count: all.length, href: qs('all') }, ...statuses.map((s) => ({ key: s, label: t.orderStatus[s], count: all.filter((o) => o.status === s).length, href: qs(s) }))]} />
      {list.length ? (
        <div className="overflow-x-auto rounded-[1rem] bg-white">
          <table className="w-full min-w-[62rem] text-left text-[0.98rem]">
            <thead className="border-b border-line text-[0.88rem] text-ink-soft">
              <tr>{['№', 'Дата', 'Клієнт', 'Доставка', 'Оплата', 'Сума', 'Статус'].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-line">
              {list.map((o) => (
                <tr key={o.id} className="hover:bg-milk/60">
                  <td className="px-4 py-3"><Link href={`/admin/orders/${o.id}`} className="font-semibold text-court hover:underline">№{o.id}</Link>{o.source === 'quick' && <span className="ml-2 rounded bg-ball px-1.5 text-[0.8rem] font-semibold">1 клік</span>}{o.lines.some((l) => l.stringing) && <span className="ml-2 rounded bg-court-100 px-1.5 text-[0.8rem] font-semibold text-court-800">перетяжка</span>}</td>
                  <td className="px-4 py-3 text-ink-soft">{fmtDate(o.createdAt)}</td>
                  <td className="px-4 py-3">{o.customer.name}<a href={`tel:${o.customer.phone}`} className="block text-[0.92rem] text-ink-soft hover:underline">{o.customer.phone}</a></td>
                  <td className="px-4 py-3">{o.delivery ? t.checkout.methods[o.delivery.method] : '—'}{o.delivery?.city && <span className="block text-[0.92rem] text-ink-soft">{o.delivery.city}</span>}</td>
                  <td className="px-4 py-3">{o.payment ? t.checkout.payments[o.payment.method] : '—'}{o.payment && <span className="block text-[0.92rem] text-ink-soft">{{ pending: 'очікується', paid: 'сплачено', not_required: 'при отриманні', failed: 'помилка' }[o.payment.status]}</span>}</td>
                  <td className="px-4 py-3 font-semibold tabular">{uah(o.total)}</td>
                  <td className="px-4 py-3"><Pill status={o.status}>{t.orderStatus[o.status]}</Pill></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <Empty text={needle ? 'Нічого не знайдено.' : 'Тут поки порожньо.'} />}
    </div>
  );
}
