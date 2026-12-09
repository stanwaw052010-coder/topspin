import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type { Product, Review } from '../types';
import type { DeliveryMethod, PaymentMethod } from '../pricing';
import { seedReviews } from '../data/reviews';
import { seedPosts, type Post } from '../data/posts';
import { seedBanners, type Banner } from '../data/banners';

/* ------------------------------------------------------------------ */
/* Entities                                                            */
/* ------------------------------------------------------------------ */
export type Role = 'customer' | 'coach' | 'content' | 'sales' | 'admin';
export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  city?: string;
  role: Role;
  passwordHash: string;
  bonus: number;
  createdAt: string;
  prefs?: { email: boolean; telegram: boolean; promo: boolean };
}
export type OrderStatus = 'new' | 'confirmed' | 'awaiting_payment' | 'paid' | 'stringing' | 'shipped' | 'ready' | 'completed' | 'cancelled';
export interface OrderLine {
  productId: string;
  variantId: string;
  sku: string;
  name: string;
  variantLabel?: string;
  qty: number;
  price: number;
  image?: string;
  stringing?: { stringId: string | null; stringName?: string; tension: number; stringPrice: number };
}
export interface Order {
  id: string;
  createdAt: string;
  status: OrderStatus;
  source: 'web' | 'quick';
  userId?: string;
  customer: { name: string; phone: string; email?: string };
  delivery?: { method: DeliveryMethod; city?: string; cityRef?: string; branch?: string; branchRef?: string; address?: string; cost: number };
  payment?: { method: PaymentMethod; status: 'pending' | 'paid' | 'not_required' | 'failed'; provider?: string; invoiceId?: string };
  lines: OrderLine[];
  promo?: string;
  subtotal: number;
  discount: number;
  bonusUsed: number;
  bonusEarned: number;
  total: number;
  comment?: string;
  noCall?: boolean;
  ttn?: string;
  locale: 'uk' | 'en';
  history: { at: string; status: OrderStatus; by?: string; note?: string }[];
}
export type BookingStatus = 'new' | 'received' | 'in_progress' | 'ready' | 'collected' | 'cancelled';
export interface Booking {
  id: string;
  createdAt: string;
  status: BookingStatus;
  kind: 'stringing' | 'test';
  date: string;
  time: string;
  rackets: number;
  racketModel?: string;
  productId?: string;
  stringId: string | null;
  stringName?: string;
  tension?: { mains: number; crosses: number };
  express?: boolean;
  handover?: 'dropoff' | 'novaposhta';
  customer: { name: string; phone: string; email?: string };
  userId?: string;
  comment?: string;
  price: number;
}
export interface PromoCode {
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  minTotal?: number;
  category?: string;
  firstOrderOnly?: boolean;
  active: boolean;
  expiresAt?: string;
  uses: number;
  description: { uk: string; en: string };
}
export interface Subscription { id: string; createdAt: string; productId: string; variantId?: string; contact: string; status: 'waiting' | 'notified' }
export interface Lead { id: string; createdAt: string; kind: 'club' | 'contact' | 'return' | 'coach' | 'test'; name: string; contact: string; company?: string; city?: string; message?: string; status: 'new' | 'in_progress' | 'done'; userId?: string }
export interface Notification { id: string; createdAt: string; channel: 'telegram' | 'email' | 'sms'; to?: string; subject: string; body: string; status: 'sent' | 'skipped' | 'failed'; reason?: string }
export interface BonusTx { id: string; userId: string; createdAt: string; amount: number; reason: string; orderId?: string }
export interface ProductOverride { price?: number; oldPrice?: number | null; hidden?: boolean; isNew?: boolean; isHit?: boolean; stock?: Record<string, number>; tagline?: { uk: string; en: string }; description?: { uk: string; en: string }; updatedAt?: string; updatedBy?: string }

interface DB {
  version: number;
  users: User[];
  orders: Order[];
  bookings: Booking[];
  reviews: Review[];
  promoCodes: PromoCode[];
  banners: Banner[];
  posts: Post[];
  subscriptions: Subscription[];
  leads: Lead[];
  newsletter: { email: string; createdAt: string }[];
  notifications: Notification[];
  bonusTx: BonusTx[];
  productOverrides: Record<string, ProductOverride>;
  customProducts: Product[];
  counters: { order: number; booking: number; quick: number };
  integrationsLog: { at: string; integration: string; ok: boolean; message: string }[];
}

/* ------------------------------------------------------------------ */
/* Storage (JSON file, atomic writes). Swap for Postgres via the same  */
/* repository functions when moving to managed hosting.                */
/* ------------------------------------------------------------------ */
const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), '.data');
const FILE = path.join(DATA_DIR, 'db.json');

export function hashPassword(pw: string) {
  const salt = crypto.randomBytes(16).toString('hex');
  const h = crypto.scryptSync(pw, salt, 64).toString('hex');
  return `${salt}:${h}`;
}
export function verifyPassword(pw: string, stored: string) {
  const [salt, h] = stored.split(':');
  if (!salt || !h) return false;
  const test = crypto.scryptSync(pw, salt, 64);
  const ref = Buffer.from(h, 'hex');
  return ref.length === test.length && crypto.timingSafeEqual(ref, test);
}

function seed(): DB {
  const now = new Date().toISOString();
  const staff = (email: string, name: string, role: Role, envPw: string | undefined, fallback: string): User => ({
    id: crypto.randomUUID(), email, name, role, passwordHash: hashPassword(envPw || fallback), bonus: 0, createdAt: now,
  });
  return {
    version: 1,
    users: [
      staff('admin@topspin.ua', 'Адміністратор', 'admin', process.env.ADMIN_PASSWORD, 'topspin-admin'),
      staff('content@topspin.ua', 'Контент-менеджер', 'content', process.env.CONTENT_PASSWORD, 'topspin-content'),
      staff('sales@topspin.ua', 'Менеджер з продажу', 'sales', process.env.SALES_PASSWORD, 'topspin-sales'),
    ],
    orders: [],
    bookings: [],
    reviews: seedReviews,
    promoCodes: [
      { code: 'FIRSTSERVE', type: 'percent', value: 10, firstOrderOnly: true, active: true, uses: 0, description: { uk: '−10% на перше замовлення', en: '−10% on your first order' } },
      { code: 'ACE500', type: 'fixed', value: 500, minTotal: 5000, active: true, uses: 0, description: { uk: '−500 ₴ від 5 000 ₴', en: '−500 ₴ on orders over 5,000 ₴' } },
      { code: 'PADEL15', type: 'percent', value: 15, category: 'padel', active: true, uses: 0, description: { uk: '−15% на все для паделу', en: '−15% on padel gear' } },
    ],
    banners: seedBanners,
    posts: seedPosts,
    subscriptions: [],
    leads: [],
    newsletter: [],
    notifications: [],
    bonusTx: [],
    productOverrides: {},
    customProducts: [],
    counters: { order: 24050, booking: 1040, quick: 300 },
    integrationsLog: [],
  };
}

type G = typeof globalThis & { __tsdb?: DB; __tsdbTimer?: NodeJS.Timeout | null };
const g = globalThis as G;

function load(): DB {
  if (g.__tsdb) return g.__tsdb;
  try {
    const raw = fs.readFileSync(FILE, 'utf8');
    g.__tsdb = JSON.parse(raw) as DB;
  } catch {
    g.__tsdb = seed();
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(FILE, JSON.stringify(g.__tsdb, null, 1));
    } catch {
      /* read-only FS during build — keep in memory */
    }
  }
  return g.__tsdb!;
}

export function db(): DB {
  return load();
}

/** Mutate and persist (debounced, atomic). */
export function tx<T>(fn: (d: DB) => T): T {
  const d = load();
  const r = fn(d);
  if (g.__tsdbTimer) clearTimeout(g.__tsdbTimer);
  g.__tsdbTimer = setTimeout(() => {
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      const tmp = FILE + '.tmp';
      fs.writeFileSync(tmp, JSON.stringify(d, null, 1));
      fs.renameSync(tmp, FILE);
    } catch (e) {
      console.error('[db] persist failed', e);
    }
  }, 60);
  return r;
}

export const uid = () => crypto.randomUUID();
