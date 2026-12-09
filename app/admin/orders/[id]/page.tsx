import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/server/db';
import { can, requireStaff } from '@/lib/server/auth';
import { getDict } from '@/lib/i18n';
import { updateOrder } from '../../actions';
import { ActionForm, Submit } from '@/components/admin/forms';
import { Card, NoAccess, PageHead, Pill, fmtDate, uah } from '@/components/admin/ui';

export const metadata = { title: 'Замовлення' };

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const u = await requireStaff(can.orders);
  if (!u) return <NoAccess />;
  const { id } = await params;
  const d = db();
  const o = d.orders.find((x) => x.id === id);
  if (!o) notFound();
  const t = getDict('uk');
  const buyer = o.userId ? d.users.find((x) => x.id === o.userId) : undefined;
  const prevOrders = o.userId ? d.orders.filter((x) => x.userId === o.userId && x.id !== o.id).length : 0;
  const stringing = o.lines.filter((l) => l.stringing);
  const row = (k: string, v: React.ReactNode) => (v ? <div className="flex justify-between gap-4 py-1.5"><dt className="text-ink-soft">{k}</dt><dd className="text-right font-semibold">{v}</dd></div> : null);

  return (
    <div className="space-y-6">
      <Link href="/admin/orders" className="link-u font-semibold">← Усі замовлення</Link>
      <PageHead title={`Замовлення №${o.id}`} lead={<span className="flex flex-wrap items-center gap-2">{fmtDate(o.createdAt)} · {o.source === 'quick' ? 'Замовлення в 1 клік' : 'Сайт'} · {o.locale.toUpperCase()} <Pill status={o.status}>{t.orderStatus[o.status]}</Pill></span>} />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          <Card title="Товари">
            <ul className="divide-y divide-line">
              {o.lines.map((l, i) => (
                <li key={i} className="flex items-center gap-4 py-3">
                  {l.image ? <Image src={l.image} alt="" width={64} height={64} className="size-16 flex-none rounded-[0.6rem] bg-milk object-contain p-1" /> : <span className="size-16 flex-none rounded-[0.6rem] bg-milk" />}
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{l.name}{l.variantLabel && <span className="font-normal text-ink-soft"> · {l.variantLabel}</span>}</p>
                    <p className="text-[0.92rem] text-ink-soft">{l.sku}</p>
                    {l.stringing && <p className="mt-1 inline-flex rounded-[0.5rem] bg-court-100 px-2.5 py-1 text-[0.9rem] leading-snug font-semibold text-court-800">Натягнути: {l.stringing.stringName ?? 'струна клієнта'}, {l.stringing.tension} кг (+{uah(l.stringing.stringPrice)})</p>}
                  </div>
                  <p className="text-right tabular">{l.qty} × {uah(l.price)}<span className="block font-semibold">{uah(l.qty * l.price)}</span></p>
                </li>
              ))}
            </ul>
            <dl className="mt-4 border-t border-line pt-3 text-[1rem]">
              {row('Товари', uah(o.subtotal))}
              {o.discount > 0 && row(`Знижка${o.promo ? ` (${o.promo})` : ''}`, `−${uah(o.discount)}`)}
              {o.bonusUsed > 0 && row('Оплачено бонусами', `−${uah(o.bonusUsed)}`)}
              {row('Доставка', o.delivery ? (o.delivery.cost ? uah(o.delivery.cost) : 'безкоштовно') : '—')}
              <div className="flex justify-between gap-4 border-t border-line pt-3 text-[1.2rem]"><dt className="font-bold">До сплати</dt><dd className="font-display font-bold tabular">{uah(o.total)}</dd></div>
              {o.bonusEarned > 0 && <p className="mt-2 text-[0.95rem] text-ink-soft">Кешбек {uah(o.bonusEarned)} нарахується клієнту, коли замовлення отримає статус «Виконано».</p>}
            </dl>
          </Card>
          {stringing.length > 0 && <p className="rounded-[0.8rem] bg-ball px-4 py-3 font-semibold">У замовленні {stringing.length === 1 ? 'є ракетка' : `${stringing.length} ракетки`} на перетяжку — поставте статус «Натягуємо струну» перед відправкою в майстерню.</p>}
          <Card title="Історія">
            <ol className="relative space-y-4 border-l-2 border-line pl-5">
              {[...o.history].reverse().map((h, i) => (
                <li key={i}>
                  <span className="absolute -left-[7px] mt-1.5 size-3 rounded-full bg-court" aria-hidden />
                  <p className="font-semibold">{t.orderStatus[h.status]} <span className="font-normal text-ink-soft">· {fmtDate(h.at)}{h.by ? ` · ${h.by}` : ''}</span></p>
                  {h.note && <p className="mt-0.5 text-[0.98rem]">{h.note}</p>}
                </li>
              ))}
            </ol>
          </Card>
        </div>
        <div className="order-first space-y-4 xl:order-none">
          <Card title="Змінити статус">
            <ActionForm action={updateOrder} className="space-y-3">
              <input type="hidden" name="id" value={o.id} />
              <label className="block"><span className="label">Статус</span>
                <select name="status" defaultValue={o.status} className="field">
                  {(Object.keys(t.orderStatus) as (keyof typeof t.orderStatus)[]).map((s) => <option key={s} value={s}>{t.orderStatus[s]}</option>)}
                </select>
              </label>
              {o.delivery && o.delivery.method.startsWith('np_') && <label className="block"><span className="label">ТТН Нової пошти</span><input name="ttn" defaultValue={o.ttn} inputMode="numeric" placeholder="20450000000000" className="field" /></label>}
              <label className="block"><span className="label">Коментар в історію <span className="font-normal opacity-70">(бачить клієнт)</span></span><textarea name="note" rows={2} className="field" maxLength={500} /></label>
              <Submit className="btn btn-primary btn-block">Зберегти</Submit>
            </ActionForm>
          </Card>
          <Card title="Клієнт">
            <dl className="text-[1rem]">
              {row('Ім’я', o.customer.name)}
              {row('Телефон', <a href={`tel:${o.customer.phone}`} className="text-court underline">{o.customer.phone}</a>)}
              {row('Email', o.customer.email && <a href={`mailto:${o.customer.email}`} className="text-court underline">{o.customer.email}</a>)}
              {row('Акаунт', buyer ? `${buyer.role === 'coach' ? 'тренер · ' : ''}${prevOrders} попер. замовл.` : 'гість')}
            </dl>
            {o.noCall && <p className="mt-3 rounded-[0.6rem] bg-court-50 px-3 py-2 font-semibold text-court-800">Просив не телефонувати — підтвердити в месенджері</p>}
            {o.comment && <p className="mt-3 rounded-[0.6rem] bg-milk px-3 py-2"><span className="font-semibold">Коментар:</span> {o.comment}</p>}
          </Card>
          <Card title="Доставка й оплата">
            <dl className="text-[1rem]">
              {row('Спосіб', o.delivery ? t.checkout.methods[o.delivery.method] : '—')}
              {row('Місто', o.delivery?.city)}
              {row('Відділення', o.delivery?.branch)}
              {row('Адреса', o.delivery?.address)}
              {row('ТТН', o.ttn && <a href={`https://novaposhta.ua/tracking/?cargo_number=${o.ttn}`} target="_blank" rel="noopener noreferrer" className="text-court underline">{o.ttn}</a>)}
              {row('Оплата', o.payment ? t.checkout.payments[o.payment.method] : '—')}
              {row('Стан', o.payment && { pending: 'очікується', paid: 'сплачено', not_required: 'при отриманні', failed: 'помилка' }[o.payment.status])}
              {row('Шлюз', o.payment?.provider)}
              {row('Інвойс', o.payment?.invoiceId)}
            </dl>
          </Card>
        </div>
      </div>
    </div>
  );
}
