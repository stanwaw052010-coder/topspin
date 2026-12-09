import Link from 'next/link';
import { db } from '@/lib/server/db';
import { can, requireStaff } from '@/lib/server/auth';
import { getProductById } from '@/lib/server/catalog';
import { notifySubscribers } from '../actions';
import { ActionForm, Submit } from '@/components/admin/forms';
import { Empty, NoAccess, PageHead, Pill, fmtDate } from '@/components/admin/ui';

export const metadata = { title: 'Чекають товар' };

export default async function Subscriptions() {
  const u = await requireStaff(can.orders);
  if (!u) return <NoAccess />;
  const subs = db().subscriptions;
  const groups = Object.entries(subs.reduce<Record<string, typeof subs>>((m, s) => ((m[s.productId] ||= []).push(s), m), {}))
    .map(([pid, items]) => ({ p: getProductById(pid), items }))
    .filter((g) => g.p)
    .sort((a, b) => b.items.filter((s) => s.status === 'waiting').length - a.items.filter((s) => s.status === 'waiting').length);
  return (
    <div className="space-y-6">
      <PageHead title="Чекають товар" lead="Клієнти, які натиснули «Повідомити про надходження». Коли товар з’явиться, надішліть лист (потрібен підключений email-сервіс) або зателефонуйте й позначте вручну." />
      {groups.length ? (
        <ul className="space-y-3">
          {groups.map(({ p, items }) => {
            const inStock = p!.variants.some((v) => v.stock > 0);
            const waiting = items.filter((s) => s.status === 'waiting');
            return (
              <li key={p!.id} className="rounded-[1rem] bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <Link href={`/admin/products/${p!.id}`} className="text-[1.1rem] font-semibold hover:underline">{p!.name}</Link>
                    <p className="text-[0.95rem] text-ink-soft">{inStock ? 'Є в наявності' : 'Немає в наявності'} · чекають: {waiting.length}</p>
                  </div>
                  {waiting.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      <ActionForm action={notifySubscribers} inline>
                        <input type="hidden" name="productId" value={p!.id} />
                        <Submit className={`btn btn-sm ${inStock ? 'btn-primary' : 'btn-outline'}`}>Надіслати листи</Submit>
                      </ActionForm>
                      <ActionForm action={notifySubscribers} inline>
                        <input type="hidden" name="productId" value={p!.id} />
                        <input type="hidden" name="manual" value="1" />
                        <Submit className="btn btn-outline btn-sm">Позначити: повідомлено</Submit>
                      </ActionForm>
                    </div>
                  )}
                </div>
                <ul className="mt-3 divide-y divide-line border-t border-line">
                  {items.map((s) => (
                    <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                      <a href={s.contact.includes('@') ? `mailto:${s.contact}` : `tel:${s.contact}`} className="text-court underline">{s.contact}</a>
                      <span className="flex items-center gap-3 text-[0.92rem] text-ink-soft">{s.variantId ? p!.variants.find((v) => v.id === s.variantId)?.sku : ''} · {fmtDate(s.createdAt)} <Pill status={s.status}>{s.status === 'waiting' ? 'чекає' : 'повідомлено'}</Pill></span>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      ) : <Empty text="Ніхто не чекає на товар." />}
    </div>
  );
}
