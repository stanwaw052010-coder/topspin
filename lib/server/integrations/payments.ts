import 'server-only';
import crypto from 'node:crypto';
import { SITE_URL } from '../../i18n/config';

/* ---------------------------- LiqPay ----------------------------- */
const LIQPAY_CHECKOUT = 'https://www.liqpay.ua/api/3/checkout';

function liqpaySign(data: string) {
  const pk = process.env.LIQPAY_PRIVATE_KEY!;
  return crypto.createHash('sha1').update(pk + data + pk).digest('base64');
}

export function liqpayCheckout(o: { orderId: string; amount: number; description: string; locale: 'uk' | 'en' }) {
  const payload = {
    version: 3,
    public_key: process.env.LIQPAY_PUBLIC_KEY,
    action: 'pay',
    amount: o.amount,
    currency: 'UAH',
    description: o.description,
    order_id: o.orderId,
    language: o.locale === 'en' ? 'en' : 'uk',
    result_url: `${SITE_URL}${o.locale === 'en' ? '/en' : ''}/checkout/success?order=${o.orderId}`,
    server_url: `${SITE_URL}/api/payments/liqpay`,
  };
  const data = Buffer.from(JSON.stringify(payload)).toString('base64');
  return { action: LIQPAY_CHECKOUT, fields: { data, signature: liqpaySign(data) } };
}

export function liqpayVerify(data: string, signature: string) {
  const expected = liqpaySign(data);
  if (expected.length !== signature.length || !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature))) return null;
  return JSON.parse(Buffer.from(data, 'base64').toString('utf8')) as { order_id: string; status: string; amount: number; payment_id?: number };
}

/* --------------------------- monobank ---------------------------- */
const MONO = 'https://api.monobank.ua/api/merchant';

export async function monoCreateInvoice(o: { orderId: string; amount: number; description: string; locale: 'uk' | 'en' }) {
  const res = await fetch(`${MONO}/invoice/create`, {
    method: 'POST',
    headers: { 'X-Token': process.env.MONO_TOKEN!, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      amount: Math.round(o.amount * 100),
      ccy: 980,
      merchantPaymInfo: { reference: o.orderId, destination: o.description },
      redirectUrl: `${SITE_URL}${o.locale === 'en' ? '/en' : ''}/checkout/success?order=${o.orderId}`,
      webHookUrl: `${SITE_URL}/api/payments/monobank`,
      validity: 3600,
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`monobank ${res.status}: ${await res.text()}`);
  return (await res.json()) as { invoiceId: string; pageUrl: string };
}

let monoKey: { pem: string; at: number } | null = null;
async function monoPubKey() {
  if (monoKey && Date.now() - monoKey.at < 3600_000) return monoKey.pem;
  const res = await fetch(`${MONO}/pubkey`, { headers: { 'X-Token': process.env.MONO_TOKEN! }, signal: AbortSignal.timeout(10000) });
  const { key } = (await res.json()) as { key: string };
  monoKey = { pem: Buffer.from(key, 'base64').toString('utf8'), at: Date.now() };
  return monoKey.pem;
}

export async function monoVerify(rawBody: string, xSign: string) {
  const pem = await monoPubKey();
  const verify = crypto.createVerify('SHA256');
  verify.update(rawBody);
  verify.end();
  return verify.verify(pem, Buffer.from(xSign, 'base64'));
}
