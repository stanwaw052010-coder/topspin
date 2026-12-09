import { liqpayVerify } from '@/lib/server/integrations/payments';
import { isConfigured } from '@/lib/server/integrations';
import { tx } from '@/lib/server/db';
import { notifyStaff } from '@/lib/server/integrations/messaging';
import { fail, json } from '@/lib/server/http';

/** LiqPay server_url callback (application/x-www-form-urlencoded: data, signature) */
export async function POST(req: Request) {
  if (!isConfigured('liqpay')) return fail('not_configured', 501);
  const form = await req.formData();
  const data = String(form.get('data') ?? '');
  const signature = String(form.get('signature') ?? '');
  const payload = liqpayVerify(data, signature);
  if (!payload) return fail('bad_signature', 403);
  const paid = payload.status === 'success' || payload.status === 'sandbox';
  const failed = ['failure', 'error', 'reversed'].includes(payload.status);
  tx((d) => {
    const o = d.orders.find((x) => x.id === payload.order_id);
    if (!o || !o.payment) return;
    if (paid && o.payment.status !== 'paid') {
      o.payment.status = 'paid';
      o.status = 'paid';
      o.history.push({ at: new Date().toISOString(), status: 'paid', by: 'liqpay' });
    } else if (failed) o.payment.status = 'failed';
  });
  if (paid) await notifyStaff(`Оплачено замовлення №${payload.order_id}`, [`LiqPay · ${payload.amount} ₴`]);
  return json({ ok: true });
}
