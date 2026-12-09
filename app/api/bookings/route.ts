import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { tx, type Booking } from '@/lib/server/db';
import { phoneSchema, nextId, unitPrice } from '@/lib/server/commerce';
import { getProductById } from '@/lib/server/catalog';
import { currentUser } from '@/lib/server/auth';
import { isValidSlot, kyivNow } from '@/lib/server/bookings';
import { notifyStaff, emailCustomer } from '@/lib/server/integrations/messaging';
import { fail, json, limited, parse } from '@/lib/server/http';
import { STRINGING_EXPRESS, STRINGING_LABOR } from '@/lib/pricing';
import { brandMap } from '@/lib/data/brands';
import { money } from '@/lib/i18n';

const schema = z.object({
  handover: z.enum(['dropoff', 'novaposhta']),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  time: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  rackets: z.number().int().min(1).max(6),
  racketModel: z.string().trim().max(120).optional(),
  stringId: z.string().max(120).nullable(),
  tension: z.object({ mains: z.number().min(16).max(32), crosses: z.number().min(16).max(32) }).nullable(),
  express: z.boolean().default(false),
  customer: z.object({ name: z.string().trim().min(2).max(120), phone: phoneSchema, email: z.string().trim().email().max(160).optional().or(z.literal('')) }),
  comment: z.string().trim().max(1000).optional(),
  locale: z.enum(['uk', 'en']).default('uk'),
});

export async function POST(req: Request) {
  if (limited(req, 'bookings', 6)) return fail('rate_limited', 429);
  const { data, error } = await parse(req, schema);
  if (error) return error;
  const user = await currentUser();
  const places = data.rackets * (data.express ? 2 : 1);
  if (data.handover === 'dropoff') {
    if (!data.date || !data.time) return fail('validation', 422, { fields: { date: 'date' } });
    if (!isValidSlot(data.date, data.time, places)) return fail('slot_taken', 409);
  }
  const s = data.stringId ? getProductById(data.stringId) : undefined;
  if (data.stringId && (!s || (s.type !== 'string-set' && s.type !== 'string-reel'))) return fail('validation', 422, { fields: { stringId: 'string' } });
  const stringPrice = s && s.type === 'string-set' ? unitPrice(s, s.variants[0].id, user) : 0;
  const express = data.express && data.handover === 'dropoff';
  const price = data.rackets * (STRINGING_LABOR + (express ? STRINGING_EXPRESS : 0) + stringPrice);
  const id = `S${nextId('booking')}`;
  const booking: Booking = {
    id,
    createdAt: new Date().toISOString(),
    status: 'new',
    kind: 'stringing',
    date: data.handover === 'dropoff' ? data.date! : kyivNow().date,
    time: data.handover === 'dropoff' ? data.time! : '—',
    rackets: data.rackets,
    racketModel: data.racketModel,
    stringId: s?.id ?? null,
    stringName: s ? `${brandMap[s.brand]?.name ?? ''} ${s.name}` : undefined,
    tension: data.tension ?? undefined,
    express,
    handover: data.handover,
    customer: { name: data.customer.name, phone: data.customer.phone, email: data.customer.email || undefined },
    userId: user?.id,
    comment: data.comment,
    price,
  };
  tx((d) => d.bookings.unshift(booking));
  revalidatePath('/stringing');
  revalidatePath('/en/stringing');
  await notifyStaff(`Запис на перетяжку ${id}`, [
    `${booking.customer.name}, ${booking.customer.phone}`,
    data.handover === 'dropoff' ? `${booking.date} о ${booking.time}${express ? ' · ЕКСПРЕС' : ''}` : 'Надішле Новою поштою',
    `${data.rackets} × ${data.racketModel || 'ракетка'}; ${booking.stringName ?? 'своя струна'}; ${data.tension ? `${data.tension.mains}/${data.tension.crosses} кг` : 'натяг — порадити'}`,
    `До сплати: ${money(price)}`,
    data.comment ?? '',
  ].filter(Boolean));
  await emailCustomer(booking.customer.email, `TOPSPIN — запис ${id}`, `<p>Запис ${id} підтверджено.</p>`);
  return json({ ok: true, id, date: booking.date, time: booking.time, price });
}
