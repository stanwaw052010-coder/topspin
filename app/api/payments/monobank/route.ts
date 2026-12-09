import { monoVerify } from '@/lib/server/integrations/payments';
import { isConfigured } from '@/lib/server/integrations';
import { tx } from '@/lib/server/db';
import { notifyStaff } from '@/lib/server/integrations/messaging';
import { fail, json } from '@/lib/server/http';

/** monobank acquiring webhook, signed with X-Sign (ECDSA). */
export async function POST(req: Request) {
  if (!isConfigured('monobank')) return fail('not_configured', 501);
  const raw = await req.text();
  const sign = req.headers.get('x-sign') ?? '';
  if (!sign || !(await monoVerify(raw, sign).catch(() => false))) return fail('bad_signature', 403);
  const body = JSON.parse(raw) as { invoiceId: string; status: string; reference: string; amount: number };
  const paid = body.status === 'success';
  tx((d) => {
    const o = d.orders.find((x) => x.id === body.reference);
    if (!o || !o.payment) return;
    if (paid && o.payment.status !== 'paid') {
      o.payment.status = 'paid';
      o.status = 'paid';
      o.history.push({ at: new Date().toISOString(), status: 'paid', by: 'monobank' });
    } else if (body.status === 'failure' || body.status === 'reversed') o.payment.status = 'failed';
  });
  if (paid) await notifyStaff(`Оплачено замовлення №${body.reference}`, [`monobank · ${body.amount / 100} ₴`]);
  return json({ ok: true });
}
