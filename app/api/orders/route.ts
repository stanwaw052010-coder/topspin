import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { orderInput, quote, toOrderLines, saveOrder, decrementStock, nextId } from '@/lib/server/commerce';
import { currentUser } from '@/lib/server/auth';
import { fail, json, limited, parse } from '@/lib/server/http';
import { liqpayCheckout, monoCreateInvoice } from '@/lib/server/integrations/payments';
import { notifyStaff, emailCustomer } from '@/lib/server/integrations/messaging';
import { onlinePayments } from '@/lib/pricing';
import { money } from '@/lib/i18n';
import { getDict } from '@/lib/i18n';
import type { Order } from '@/lib/server/db';
import { tx } from '@/lib/server/db';

export async function POST(req: Request) {
  if (limited(req, 'orders', 8)) return fail('rate_limited', 429);
  const { data, error } = await parse(req, orderInput);
  if (error) return error;
  const user = await currentUser();
  const d = data.delivery;
  const needsBranch = d.method === 'np_branch' || d.method === 'np_locker';
  const needsAddress = d.method === 'np_courier' || d.method === 'kyiv_courier' || d.method === 'ukrposhta';
  const fields: Record<string, string> = {};
  if (d.method !== 'pickup' && d.method !== 'kyiv_courier' && !d.city) fields['delivery.city'] = 'city';
  if (needsBranch && !d.branch) fields['delivery.branch'] = 'branch';
  if (needsAddress && !d.address) fields['delivery.address'] = 'address';
  if (Object.keys(fields).length) return fail('validation', 422, { fields });

  const q = await quote({ lines: data.lines, promo: data.promo, useBonus: data.useBonus, delivery: { method: d.method, cityRef: d.cityRef }, phone: data.customer.phone }, user, data.locale);
  const available = q.lines.filter((l) => l.available);
  if (!available.length) return fail('empty', 409);
  const pay = q.payments.find((p) => p.method === data.payment);
  if (!pay?.available) return fail('payment_unavailable', 409);

  const id = nextId('order');
  const online = onlinePayments.includes(data.payment);
  const now = new Date().toISOString();
  const order: Order = {
    id,
    createdAt: now,
    status: online ? 'awaiting_payment' : 'new',
    source: 'web',
    userId: user?.id,
    customer: { name: data.customer.name, phone: data.customer.phone, email: data.customer.email || undefined },
    delivery: { method: d.method, city: d.method === 'kyiv_courier' ? 'Київ' : d.city, cityRef: d.cityRef, branch: d.branch, branchRef: d.branchRef, address: d.address, cost: q.delivery.cost },
    payment: { method: data.payment, status: online ? 'pending' : 'not_required', provider: online ? (q.gateway ?? undefined) : undefined },
    lines: toOrderLines(q),
    promo: q.promo?.ok ? q.promo.code : undefined,
    subtotal: q.subtotal,
    discount: q.discount,
    bonusUsed: q.bonusUsed,
    bonusEarned: q.bonusEarned,
    total: q.total,
    comment: data.comment,
    noCall: data.noCall,
    locale: data.locale,
    history: [{ at: now, status: online ? 'awaiting_payment' : 'new', by: 'site' }],
  };

  let payment: { type: 'form'; action: string; fields: Record<string, string> } | { type: 'redirect'; url: string } | undefined;
  if (online) {
    const desc = `TOPSPIN #${id}`;
    try {
      if (q.gateway === 'liqpay') {
        const f = liqpayCheckout({ orderId: id, amount: q.total, description: desc, locale: data.locale });
        payment = { type: 'form', action: f.action, fields: f.fields };
      } else if (q.gateway === 'monobank') {
        const inv = await monoCreateInvoice({ orderId: id, amount: q.total, description: desc, locale: data.locale });
        order.payment!.invoiceId = inv.invoiceId;
        payment = { type: 'redirect', url: inv.pageUrl };
      }
    } catch (e) {
      console.error('[payment] gateway error', e);
      return fail('payment_gateway_error', 502);
    }
  }

  saveOrder(order);
  decrementStock(order.lines);
  revalidatePath('/', 'layout');

  const dict = getDict('uk');
  await notifyStaff(`Нове замовлення №${id} — ${money(order.total)}`, [
    `${order.customer.name}, ${order.customer.phone}${order.noCall ? ' (не дзвонити)' : ''}`,
    `${dict.checkout.methods[d.method]}${order.delivery?.city ? `, ${order.delivery.city}` : ''}${d.branch ? `, ${d.branch}` : ''}${d.address ? `, ${d.address}` : ''}`,
    `Оплата: ${dict.checkout.payments[data.payment]}`,
    ...order.lines.map((l) => `• ${l.name} ${l.variantLabel ?? ''} × ${l.qty}${l.stringing ? ` + перетяжка ${l.stringing.stringName} ${l.stringing.tension} кг` : ''}`),
    order.comment ? `Коментар: ${order.comment}` : '',
  ].filter(Boolean));
  const t = getDict(data.locale);
  await emailCustomer(order.customer.email, t.checkout.successTitle.replace('{id}', id), `<p>${t.checkout.successText}</p><p><b>${t.cart.total}: ${money(order.total, data.locale)}</b></p>`);

  const jar = await cookies();
  jar.set('ts_last_order', id, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 7 });
  if (user && !user.phone) tx((db) => { const u = db.users.find((x) => x.id === user.id); if (u) u.phone = order.customer.phone; });
  return json({ ok: true, id, payment });
}
