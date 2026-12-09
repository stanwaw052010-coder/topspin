import Link from 'next/link';
import { db } from '@/lib/server/db';
import { can, requireStaff } from '@/lib/server/auth';
import { brandName, getProductById, showDemoReviews } from '@/lib/server/catalog';
import { moderateReview } from '../actions';
import { ActionForm, Submit } from '@/components/admin/forms';
import { Empty, NoAccess, PageHead, Pill, Tabs, fmtDate } from '@/components/admin/ui';

export const metadata = { title: 'Відгуки' };
const st = { pending: 'На модерації', approved: 'Опубліковані', rejected: 'Відхилені' } as const;

export default async function Reviews({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const u = await requireStaff(can.content);
  if (!u) return <NoAccess />;
  const { status = 'pending' } = await searchParams;
  const all = db().reviews;
  const list = all.filter((r) => r.status === status).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return (
    <div className="space-y-6">
      <PageHead title="Відгуки" lead="Нові відгуки з’являються на сайті лише після схвалення. Позначка «Купив у нас» ставиться автоматично, якщо автор має виконане замовлення з цим товаром." />
      <Tabs active={status} items={(Object.keys(st) as (keyof typeof st)[]).map((k) => ({ key: k, label: st[k], href: `/admin/reviews?status=${k}`, count: all.filter((r) => r.status === k).length }))} />
      {list.length ? (
        <ul className="grid grid-cols-1 gap-3 xl:grid-cols-2">
          {list.slice(0, 60).map((r) => {
            const p = getProductById(r.productId);
            return (
              <li key={r.id} className="rounded-[1rem] bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display text-[1.2rem] font-bold text-court" aria-label={`Оцінка ${r.rating} з 5`}>{'★'.repeat(r.rating)}<span className="text-line">{'★'.repeat(5 - r.rating)}</span></span>
                  <span className="text-[0.92rem] text-ink-soft">{fmtDate(r.createdAt)}</span>
                </div>
                <p className="mt-2 font-semibold">{r.author}{r.city && <span className="font-normal text-ink-soft"> · {r.city}</span>}{r.demo ? <span className="ml-2"><Pill status="pending">{showDemoReviews() ? 'Демо-відгук' : 'Демо-відгук · не показується на сайті'}</Pill></span> : r.verified && <span className="ml-2"><Pill status="approved">Купив у нас</Pill></span>}</p>
                {p && <Link href={`/product/${p.slug}`} target="_blank" className="text-[0.95rem] text-court underline">{brandName(p.brand)} {p.name}</Link>}
                <p className="mt-3 rounded-[0.6rem] bg-milk px-3 py-2 whitespace-pre-line">{r.text}</p>
                <ActionForm action={moderateReview} className="mt-4 space-y-3">
                  <input type="hidden" name="id" value={r.id} />
                  <label className="block"><span className="label">Відповідь магазину <span className="font-normal opacity-70">(необов’язково, публікується під відгуком)</span></span><textarea name="reply" defaultValue={r.reply} rows={2} maxLength={800} className="field" /></label>
                  <div className="flex flex-wrap gap-2">
                    {r.status !== 'approved' && <Submit name="status" value="approved" className="btn btn-court btn-sm">Опублікувати</Submit>}
                    {r.status === 'approved' && <Submit name="status" value="approved" className="btn btn-dark btn-sm">Зберегти відповідь</Submit>}
                    {r.status !== 'rejected' && <Submit name="status" value="rejected" className="btn btn-outline btn-sm">Відхилити</Submit>}
                    {r.status === 'rejected' && <Submit name="status" value="pending" className="btn btn-outline btn-sm">Повернути на модерацію</Submit>}
                  </div>
                </ActionForm>
              </li>
            );
          })}
        </ul>
      ) : <Empty text={status === 'pending' ? 'Усі відгуки перевірено.' : 'Тут порожньо.'} />}
    </div>
  );
}
