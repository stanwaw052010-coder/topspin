import { z } from 'zod';
import { currentUser, publicUser } from '@/lib/server/auth';
import { tx, db } from '@/lib/server/db';
import { fail, json, parse } from '@/lib/server/http';
import { phoneSchema } from '@/lib/server/commerce';

export async function GET() {
  const u = await currentUser();
  if (!u) return json({ user: null });
  const d = db();
  return json({
    user: publicUser(u),
    counts: { orders: d.orders.filter((o) => o.userId === u.id).length, bookings: d.bookings.filter((b) => b.userId === u.id).length },
  });
}

const schema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  phone: phoneSchema.optional().or(z.literal('')),
  city: z.string().trim().max(120).optional(),
  prefs: z.object({ email: z.boolean(), telegram: z.boolean(), promo: z.boolean() }).optional(),
});

export async function PATCH(req: Request) {
  const u = await currentUser();
  if (!u) return fail('unauthorized', 401);
  const { data, error } = await parse(req, schema);
  if (error) return error;
  const updated = tx((d) => {
    const x = d.users.find((y) => y.id === u.id)!;
    if (data.name !== undefined) {
      x.name = data.name;
      x.phone = data.phone || undefined;
      x.city = data.city || undefined;
    }
    if (data.prefs) x.prefs = data.prefs;
    return x;
  });
  return json({ ok: true, user: publicUser(updated) });
}
