import { z } from 'zod';
import { tx, uid, db } from '@/lib/server/db';
import { getProductById } from '@/lib/server/catalog';
import { currentUser } from '@/lib/server/auth';
import { notifyStaff } from '@/lib/server/integrations/messaging';
import { fail, json, limited, parse } from '@/lib/server/http';

const schema = z.object({ productId: z.string().max(120), author: z.string().trim().min(2).max(60), rating: z.number().int().min(1).max(5), text: z.string().trim().min(10).max(2000), level: z.enum(['beginner', 'amateur', 'advanced', 'kid']).optional(), city: z.string().trim().max(60).optional() });

export async function POST(req: Request) {
  if (limited(req, 'reviews', 4)) return fail('rate_limited', 429);
  const { data, error } = await parse(req, schema);
  if (error) return error;
  const p = getProductById(data.productId);
  if (!p) return fail('not_found', 404);
  const user = await currentUser();
  const verified = !!user && db().orders.some((o) => o.userId === user.id && o.status === 'completed' && o.lines.some((l) => l.productId === p.id));
  tx((d) => d.reviews.unshift({ id: uid(), productId: p.id, author: data.author, city: data.city, rating: data.rating, text: data.text, level: data.level, createdAt: new Date().toISOString(), status: 'pending', verified }));
  await notifyStaff('Новий відгук на модерацію', [`${p.name}: ${data.rating}★ — ${data.author}`, data.text.slice(0, 300)]);
  return json({ ok: true });
}
