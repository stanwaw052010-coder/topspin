import { z } from 'zod';
import { phoneSchema, nextId, saveOrder, unitPrice } from '@/lib/server/commerce';
import { getProductById } from '@/lib/server/catalog';
import { currentUser } from '@/lib/server/auth';
import { notifyStaff } from '@/lib/server/integrations/messaging';
import { fail, json, limited, parse } from '@/lib/server/http';
import { productName, variantLabel } from '@/lib/catalog/cards';
import { brandMap } from '@/lib/data/brands';
import { money } from '@/lib/i18n';

const schema = z.object({ productId: z.string().max(120), variantId: z.string().max(160), name: z.string().trim().max(120).optional(), phone: phoneSchema, locale: z.enum(['uk', 'en']).default('uk') });

export async function POST(req: Request) {
  if (limited(req, 'quick', 6)) return fail('rate_limited', 429);
  const { data, error } = await parse(req, schema);
  if (error) return error;
  const p = getProductById(data.productId);
  const v = p?.variants.find((x) => x.id === data.variantId);
  if (!p || !v) return fail('not_found', 404);
  const user = await currentUser();
  const price = unitPrice(p, v.id, user);
  const id = `Q${nextId('quick')}`;
  const now = new Date().toISOString();
  saveOrder({
    id, createdAt: now, status: 'new', source: 'quick', userId: user?.id,
    customer: { name: data.name || user?.name || '—', phone: data.phone },
    lines: [{ productId: p.id, variantId: v.id, sku: v.sku, name: `${brandMap[p.brand]?.name ?? ''} ${productName(p, data.locale)}`, variantLabel: variantLabel(v, p, data.locale), qty: 1, price, image: p.images[0] }],
    subtotal: price, discount: 0, bonusUsed: 0, bonusEarned: 0, total: price, locale: data.locale,
    history: [{ at: now, status: 'new', by: 'site' }],
  });
  await notifyStaff(`Купівля в 1 клік ${id}`, [`${data.name || ''} ${data.phone}`, `${brandMap[p.brand]?.name} ${p.name} ${variantLabel(v, p, 'uk')} — ${money(price)}`]);
  return json({ ok: true, id });
}
