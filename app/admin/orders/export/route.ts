import { db } from '@/lib/server/db';
import { can, requireStaff } from '@/lib/server/auth';
import { getDict } from '@/lib/i18n';

/** CSV for accounting / BAS import. Semicolon-separated with BOM so Excel opens Cyrillic correctly. */
export async function GET(req: Request) {
  const u = await requireStaff(can.orders);
  if (!u) return new Response('forbidden', { status: 403 });
  const status = new URL(req.url).searchParams.get('status');
  const t = getDict('uk');
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = db().orders.filter((o) => !status || o.status === status).map((o) => [
    o.id, o.createdAt, t.orderStatus[o.status], o.customer.name, o.customer.phone, o.customer.email,
    o.delivery ? t.checkout.methods[o.delivery.method] : '', o.delivery?.city, o.delivery?.branch ?? o.delivery?.address, o.ttn,
    o.payment ? t.checkout.payments[o.payment.method] : '', o.payment?.status,
    o.lines.map((l) => `${l.sku} × ${l.qty}${l.stringing ? ` (+струна ${l.stringing.stringName ?? 'своя'} ${l.stringing.tension} кг)` : ''}`).join(' | '),
    o.subtotal, o.discount, o.bonusUsed, o.delivery?.cost ?? 0, o.total, o.promo,
  ]);
  const head = ['№', 'Дата', 'Статус', 'Клієнт', 'Телефон', 'Email', 'Доставка', 'Місто', 'Відділення/адреса', 'ТТН', 'Оплата', 'Стан оплати', 'Товари', 'Сума товарів', 'Знижка', 'Бонуси', 'Доставка ₴', 'До сплати', 'Промокод'];
  const csv = '﻿' + [head, ...rows].map((r) => r.map(esc).join(';')).join('\r\n');
  return new Response(csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="topspin-orders-${new Date().toISOString().slice(0, 10)}.csv"`, 'Cache-Control': 'no-store' } });
}
