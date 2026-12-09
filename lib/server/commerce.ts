import 'server-only';
import { z } from 'zod';
import { db, tx, uid, type Order, type OrderLine, type PromoCode, type User } from './db';
import { getProductById, inCategory } from './catalog';
import { productName, variantLabel } from '../catalog/cards';
import { bonusFor, coachPrice, deliveryCost, deliveryMethods, MAX_BONUS_SHARE, onlinePayments, paymentMethods, paymentsFor, type DeliveryMethod, type PaymentMethod } from '../pricing';
import { npPrice } from './integrations/novaposhta';
import { isConfigured, paymentGateway } from './integrations';
import { brandMap } from '../data/brands';
import type { Locale, Product } from '../types';

/* ------------------------------------------------------------------ */
/* Validation                                                          */
/* ------------------------------------------------------------------ */
export const phoneSchema = z
  .string()
  .transform((s) => s.replace(/[^\d+]/g, ''))
  .transform((s) => (s.startsWith('0') && s.length === 10 ? `+38${s}` : s.startsWith('380') ? `+${s}` : s))
  .refine((s) => /^\+380\d{9}$/.test(s), 'phone');

export const lineInput = z.object({
  productId: z.string().min(1).max(120),
  variantId: z.string().min(1).max(160),
  qty: z.number().int().min(1).max(99),
  stringing: z.object({ stringId: z.string().max(120).nullable(), tension: z.number().min(16).max(32) }).optional(),
});
export type LineInput = z.infer<typeof lineInput>;

export const orderInput = z.object({
  lines: z.array(lineInput).min(1).max(50),
  customer: z.object({ name: z.string().trim().min(2).max(120), phone: phoneSchema, email: z.string().trim().email().max(160).optional().or(z.literal('')) }),
  delivery: z.object({
    method: z.enum(deliveryMethods as [DeliveryMethod, ...DeliveryMethod[]]),
    city: z.string().trim().max(120).optional(),
    cityRef: z.string().max(60).optional(),
    branch: z.string().trim().max(200).optional(),
    branchRef: z.string().max(60).optional(),
    address: z.string().trim().max(240).optional(),
  }),
  payment: z.enum(paymentMethods as [PaymentMethod, ...PaymentMethod[]]),
  promo: z.string().trim().max(40).optional(),
  useBonus: z.boolean().optional(),
  comment: z.string().trim().max(1000).optional(),
  noCall: z.boolean().optional(),
  locale: z.enum(['uk', 'en']).default('uk'),
});

/* ------------------------------------------------------------------ */
/* Quote                                                               */
/* ------------------------------------------------------------------ */
export interface QuoteLine {
  key: string;
  productId: string;
  variantId: string;
  slug: string;
  name: string;
  brand: string;
  variantLabel: string;
  image: string;
  qty: number;
  maxQty: number;
  price: number;
  basePrice: number;
  available: boolean;
  category: string;
  stringing?: { stringId: string | null; stringName: string; tension: number; stringPrice: number };
  lineTotal: number;
}

export interface Quote {
  lines: QuoteLine[];
  subtotal: number;
  discount: number;
  promo?: { code: string; ok: boolean; reason?: string; description?: string };
  bonusAvailable: number;
  bonusUsed: number;
  bonusEarned: number;
  delivery: { method?: DeliveryMethod; cost: number; estimated: boolean };
  total: number;
  coach: boolean;
  payments: { method: PaymentMethod; available: boolean }[];
  gateway: 'liqpay' | 'monobank' | null;
}

const stringable = (p: Product) => p.type === 'tennis-racket';

export function unitPrice(p: Product, variantId: string, user?: User | null) {
  const v = p.variants.find((x) => x.id === variantId);
  const base = v?.price ?? p.price;
  if (user?.role === 'coach' && p.type !== 'gift-card') return coachPrice(base);
  return base;
}

function promoCheck(code: string | undefined, lines: QuoteLine[], subtotal: number, user: User | null, phone?: string): { promo?: Quote['promo']; discount: number } {
  if (!code) return { discount: 0 };
  const c: PromoCode | undefined = db().promoCodes.find((x) => x.code.toUpperCase() === code.toUpperCase());
  if (!c || !c.active || (c.expiresAt && new Date(c.expiresAt) < new Date())) return { promo: { code, ok: false, reason: 'invalid' }, discount: 0 };
  if (c.minTotal && subtotal < c.minTotal) return { promo: { code: c.code, ok: false, reason: 'min', description: c.description.uk }, discount: 0 };
  if (c.firstOrderOnly) {
    const prior = db().orders.some((o) => o.status !== 'cancelled' && ((user && o.userId === user.id) || (phone && o.customer.phone === phone)));
    if (prior) return { promo: { code: c.code, ok: false, reason: 'first' }, discount: 0 };
  }
  const base = c.category ? lines.filter((l) => l.category === c.category || l.category.split(',').includes(c.category!)).reduce((a, l) => a + l.lineTotal, 0) : subtotal;
  if (base <= 0) return { promo: { code: c.code, ok: false, reason: 'category' }, discount: 0 };
  const discount = c.type === 'percent' ? Math.round((base * c.value) / 100) : Math.min(c.value, base);
  return { promo: { code: c.code, ok: true, description: c.description.uk }, discount };
}

export async function quote(input: { lines: LineInput[]; promo?: string; useBonus?: boolean; delivery?: { method: DeliveryMethod; cityRef?: string }; phone?: string }, user: User | null, locale: Locale): Promise<Quote> {
  const lines: QuoteLine[] = [];
  for (const li of input.lines) {
    const p = getProductById(li.productId);
    const v = p?.variants.find((x) => x.id === li.variantId);
    if (!p || !v || p.hidden) continue;
    const price = unitPrice(p, v.id, user);
    const maxQty = p.type === 'gift-card' ? 20 : v.stock;
    const qty = Math.max(1, Math.min(li.qty, Math.max(1, maxQty)));
    let stringing: QuoteLine['stringing'];
    if (li.stringing && stringable(p)) {
      const s = li.stringing.stringId ? getProductById(li.stringing.stringId) : undefined;
      const sp = s && (s.type === 'string-set') ? unitPrice(s, s.variants[0].id, user) : 0;
      stringing = {
        stringId: s && s.type === 'string-set' ? s.id : null,
        stringName: s && s.type === 'string-set' ? `${brandMap[s.brand]?.name ?? ''} ${s.name}` : locale === 'uk' ? 'Заводська струна' : 'Factory string',
        tension: li.stringing.tension,
        stringPrice: sp,
      };
    }
    const lineTotal = (price + (stringing?.stringPrice ?? 0)) * qty;
    lines.push({
      key: `${p.id}|${v.id}|${stringing ? `${stringing.stringId}:${stringing.tension}` : ''}`,
      productId: p.id,
      variantId: v.id,
      slug: p.slug,
      name: productName(p, locale),
      brand: brandMap[p.brand]?.name ?? p.brand,
      variantLabel: variantLabel(v, p, locale),
      image: p.images[0],
      qty,
      maxQty,
      price,
      basePrice: v.price ?? p.price,
      available: maxQty > 0,
      category: [p.category, ...(p.extraCategories ?? [])].join(','),
      stringing,
      lineTotal,
    });
  }
  const available = lines.filter((l) => l.available);
  const subtotal = available.reduce((a, l) => a + l.lineTotal, 0);
  const { promo, discount } = promoCheck(input.promo, available, subtotal, user, input.phone);
  const afterDiscount = Math.max(0, subtotal - discount);
  const bonusAvailable = user ? Math.min(user.bonus, Math.floor(afterDiscount * MAX_BONUS_SHARE)) : 0;
  const bonusUsed = input.useBonus ? bonusAvailable : 0;
  const goods = afterDiscount - bonusUsed;

  let dCost = 0;
  let estimated = true;
  const method = input.delivery?.method;
  if (method) {
    dCost = deliveryCost(method, subtotal) ?? 0;
    if (dCost > 0 && input.delivery?.cityRef && isConfigured('novaposhta') && method.startsWith('np_')) {
      try {
        const c = await npPrice(input.delivery.cityRef, goods, method === 'np_courier' ? 'courier' : method === 'np_locker' ? 'locker' : 'branch');
        if (typeof c === 'number') {
          dCost = Math.round(c);
          estimated = false;
        }
      } catch {
        /* keep estimate */
      }
    }
  }
  const gateway = paymentGateway();
  const allowed = method ? paymentsFor(method) : paymentMethods;
  return {
    lines,
    subtotal,
    discount,
    promo,
    bonusAvailable,
    bonusUsed,
    bonusEarned: user ? bonusFor(goods) : 0,
    delivery: { method, cost: dCost, estimated },
    total: goods + dCost,
    coach: user?.role === 'coach',
    payments: paymentMethods.map((m) => ({ method: m, available: allowed.includes(m) && (m === 'parts' ? false : onlinePayments.includes(m) ? !!gateway : true) })),
    gateway,
  };
}

/* ------------------------------------------------------------------ */
/* Orders                                                              */
/* ------------------------------------------------------------------ */
export function nextId(kind: 'order' | 'booking' | 'quick') {
  return tx((d) => {
    d.counters[kind] += 1;
    return String(d.counters[kind]);
  });
}

export function decrementStock(lines: { productId: string; variantId: string; qty: number }[]) {
  tx((d) => {
    for (const l of lines) {
      const p = getProductById(l.productId);
      const v = p?.variants.find((x) => x.id === l.variantId);
      if (!p || !v || p.type === 'gift-card') continue;
      const o = (d.productOverrides[p.id] ||= {});
      (o.stock ||= {})[v.id] = Math.max(0, v.stock - l.qty);
    }
  });
}

export function toOrderLines(q: Quote): OrderLine[] {
  return q.lines
    .filter((l) => l.available)
    .map((l) => ({
      productId: l.productId,
      variantId: l.variantId,
      sku: l.variantId,
      name: `${l.brand} ${l.name}`.trim(),
      variantLabel: l.variantLabel,
      qty: l.qty,
      price: l.price,
      image: l.image,
      stringing: l.stringing ? { stringId: l.stringing.stringId, stringName: l.stringing.stringName, tension: l.stringing.tension, stringPrice: l.stringing.stringPrice } : undefined,
    }));
}

export function saveOrder(o: Order) {
  tx((d) => {
    d.orders.unshift(o);
    if (o.promo) {
      const c = d.promoCodes.find((x) => x.code === o.promo);
      if (c) c.uses++;
    }
    if (o.userId && o.bonusUsed > 0) {
      const u = d.users.find((x) => x.id === o.userId);
      if (u) {
        u.bonus = Math.max(0, u.bonus - o.bonusUsed);
        d.bonusTx.unshift({ id: uid(), userId: u.id, createdAt: o.createdAt, amount: -o.bonusUsed, reason: 'order', orderId: o.id });
      }
    }
  });
}

/** Credit cashback when an order is completed (called from admin). */
export function creditBonus(orderId: string) {
  tx((d) => {
    const o = d.orders.find((x) => x.id === orderId);
    if (!o || !o.userId || o.bonusEarned <= 0) return;
    if (d.bonusTx.some((t) => t.orderId === orderId && t.amount > 0)) return;
    const u = d.users.find((x) => x.id === o.userId);
    if (!u) return;
    u.bonus += o.bonusEarned;
    d.bonusTx.unshift({ id: uid(), userId: u.id, createdAt: new Date().toISOString(), amount: o.bonusEarned, reason: 'cashback', orderId });
  });
}
