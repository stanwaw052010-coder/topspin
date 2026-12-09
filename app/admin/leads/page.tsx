import { db } from '@/lib/server/db';
import { can, requireStaff } from '@/lib/server/auth';
import { updateLead } from '../actions';
import { ActionForm, AutoSelect, Submit } from '@/components/admin/forms';
import { Empty, NoAccess, PageHead, Pill, Tabs, fmtDate } from '@/components/admin/ui';

export const metadata = { title: 'Заявки' };
const kinds = { club: 'Клуб / тренер', contact: 'Повідомлення', return: 'Повернення', coach: 'Тренерський акаунт', test: 'Тест-драйв' } as const;
const st = { new: 'Нова', in_progress: 'В роботі', done: 'Закрита' } as const;

export default async function Leads({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  const u = await requireStaff(can.orders);
  if (!u) return <NoAccess />;
  const { kind = 'all' } = await searchParams;
  const d = db();
  const all = d.leads;
  const list = all.filter((l) => kind === 'all' || l.kind === kind);
  return (
    <div className="space-y-6">
      <PageHead title="Заявки" lead="Форми з сайту: контакти, клуби, повернення, тест-драйви й запити на тренерський акаунт. Дублікати також приходять у Telegram менеджерам, якщо бот підключено." />
      <Tabs active={kind} items={[{ key: 'all', label: 'Усі', href: '/admin/leads', count: all.length }, ...(Object.keys(kinds) as (keyof typeof kinds)[]).map((k) => ({ key: k, label: kinds[k], href: `/admin/leads?kind=${k}`, count: all.filter((l) => l.kind === k).length }))]} />
      {list.length ? (
        <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {list.map((l) => {
            const acc = l.userId ? d.users.find((x) => x.id === l.userId) : undefined;
            return (
              <li key={l.id} className={`rounded-[1rem] bg-white p-5 ${l.status === 'done' ? 'opacity-70' : ''}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-2"><Pill status={l.status}>{st[l.status]}</Pill><span className="font-semibold">{kinds[l.kind]}</span></span>
                  <span className="text-[0.92rem] text-ink-soft">{fmtDate(l.createdAt)}</span>
                </div>
                <p className="mt-3 text-[1.1rem] font-semibold">{l.name}{l.company && <span className="font-normal text-ink-soft"> · {l.company}</span>}{l.city && <span className="font-normal text-ink-soft"> · {l.city}</span>}</p>
                <a href={l.contact.includes('@') ? `mailto:${l.contact}` : `tel:${l.contact}`} className="text-court underline">{l.contact}</a>
                {l.message && <p className="mt-3 rounded-[0.6rem] bg-milk px-3 py-2 whitespace-pre-line">{l.message}</p>}
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <ActionForm action={updateLead} inline>
                    <input type="hidden" name="id" value={l.id} />
                    <AutoSelect name="status" defaultValue={l.status} options={Object.entries(st).map(([value, label]) => ({ value, label }))} label="Статус заявки" />
                  </ActionForm>
                  {l.kind === 'coach' && acc && acc.role === 'customer' && (
                    <ActionForm action={updateLead} inline>
                      <input type="hidden" name="id" value={l.id} />
                      <input type="hidden" name="status" value="done" />
                      <input type="hidden" name="approveCoach" value="1" />
                      <Submit className="btn btn-court btn-sm">Підтвердити тренера</Submit>
                    </ActionForm>
                  )}
                  {l.kind === 'coach' && acc?.role === 'coach' && <Pill status="approved">тренерські ціни активні</Pill>}
                </div>
              </li>
            );
          })}
        </ul>
      ) : <Empty text="Заявок немає." />}
    </div>
  );
}
