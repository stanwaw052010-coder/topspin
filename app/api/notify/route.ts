import { z } from 'zod';
import { tx, uid } from '@/lib/server/db';
import { getProductById } from '@/lib/server/catalog';
import { fail, json, limited, parse } from '@/lib/server/http';

const schema = z.object({ productId: z.string().max(120), variantId: z.string().max(160).optional(), contact: z.string().trim().min(5).max(160) });

export async function POST(req: Request) {
  if (limited(req, 'notify', 10)) return fail('rate_limited', 429);
  const { data, error } = await parse(req, schema);
  if (error) return error;
  const okContact = /^\S+@\S+\.\S+$/.test(data.contact) || /^\+?\d[\d\s()-]{8,}$/.test(data.contact);
  if (!okContact) return fail('validation', 422, { fields: { contact: 'contact' } });
  if (!getProductById(data.productId)) return fail('not_found', 404);
  tx((d) => {
    const dup = d.subscriptions.find((s) => s.productId === data.productId && s.variantId === data.variantId && s.contact === data.contact && s.status === 'waiting');
    if (!dup) d.subscriptions.unshift({ id: uid(), createdAt: new Date().toISOString(), productId: data.productId, variantId: data.variantId, contact: data.contact, status: 'waiting' });
  });
  return json({ ok: true });
}
