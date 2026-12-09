import { db, type Role } from '@/lib/server/db';
import { can, requireStaff } from '@/lib/server/auth';
import { setUserRole } from '../actions';
import { ActionForm, AutoSelect } from '@/components/admin/forms';
import { Empty, NoAccess, PageHead, Tabs, uah } from '@/components/admin/ui';

export const metadata = { title: 'Користувачі' };
const roles: Record<Role, string> = { customer: 'Покупець', coach: 'Тренер (−10%)', content: 'Контент-менеджер', sales: 'Менеджер з продажу', admin: 'Адміністратор' };

export default async function Users({ searchParams }: { searchParams: Promise<{ role?: string; q?: string }> }) {
  const u = await requireStaff(can.users);
  if (!u) return <NoAccess />;
  const { role = 'all', q = '' } = await searchParams;
  const d = db();
  const n = q.trim().toLowerCase();
  const list = d.users.filter((x) => role === 'all' || x.role === role).filter((x) => !n || `${x.name} ${x.email} ${x.phone ?? ''}`.toLowerCase().includes(n));
  return (
    <div className="space-y-6">
      <PageHead title="Користувачі" lead="Ролі: контент-менеджер — товари, тексти, банери, блог, відгуки; менеджер з продажу — замовлення, перетяжка, заявки; адміністратор — усе, плюс промокоди, ролі й інтеграції." />
      <form className="flex max-w-xl gap-2" role="search">
        {role !== 'all' && <input type="hidden" name="role" value={role} />}
        <input name="q" defaultValue={q} placeholder="Ім’я, email або телефон" className="field flex-1" aria-label="Пошук" />
        <button className="btn btn-dark">Знайти</button>
      </form>
      <Tabs active={role} items={[{ key: 'all', label: 'Усі', href: '/admin/users', count: d.users.length }, ...(Object.keys(roles) as Role[]).map((r) => ({ key: r, label: roles[r], href: `/admin/users?role=${r}`, count: d.users.filter((x) => x.role === r).length }))]} />
      {list.length ? (
        <div className="overflow-x-auto rounded-[1rem] bg-white">
          <table className="w-full min-w-[52rem] text-left text-[0.98rem]">
            <thead className="border-b border-line text-[0.88rem] text-ink-soft"><tr>{['Користувач', 'Телефон', 'Замовлень', 'Бонуси', 'З нами з', 'Роль'].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-line">
              {list.map((x) => (
                <tr key={x.id}>
                  <td className="px-4 py-3"><span className="block font-semibold">{x.name}</span><a href={`mailto:${x.email}`} className="text-[0.92rem] text-ink-soft hover:underline">{x.email}</a></td>
                  <td className="px-4 py-3">{x.phone || '—'}</td>
                  <td className="px-4 py-3 tabular">{d.orders.filter((o) => o.userId === x.id).length}</td>
                  <td className="px-4 py-3 tabular">{uah(x.bonus)}</td>
                  <td className="px-4 py-3 text-ink-soft">{new Date(x.createdAt).toLocaleDateString('uk-UA')}</td>
                  <td className="w-60 px-4 py-3">
                    {x.id === u.id ? <span className="font-semibold">{roles[x.role]} (ви)</span> : (
                      <ActionForm action={setUserRole}>
                        <input type="hidden" name="id" value={x.id} />
                        <AutoSelect name="role" defaultValue={x.role} options={(Object.keys(roles) as Role[]).map((r) => ({ value: r, label: roles[r] }))} label={`Роль ${x.name}`} />
                      </ActionForm>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <Empty text="Нікого не знайдено." />}
    </div>
  );
}
