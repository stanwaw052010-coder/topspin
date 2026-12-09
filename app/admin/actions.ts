'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { db, tx, uid, type BookingStatus, type OrderStatus, type Role } from '@/lib/server/db';
import { can, requireStaff } from '@/lib/server/auth';
import { creditBonus } from '@/lib/server/commerce';
import { getProductById, getProducts } from '@/lib/server/catalog';
import { applyStockRows, syncFromBas } from '@/lib/server/integrations/bas';
import { emailCustomer } from '@/lib/server/integrations/messaging';
import { getDict } from '@/lib/i18n';
import type { Block } from '@/lib/data/posts';

export type ActionState = { ok: boolean; message: string } | null;
const ok = (message: string): ActionState => ({ ok: true, message });
const no = (message: string): ActionState => ({ ok: false, message });
const now = () => new Date().toISOString();
/** Every storefront page reads from the same store: refresh them all after a change. */
const refresh = () => revalidatePath('/', 'layout');
const str = (fd: FormData, k: string) => String(fd.get(k) ?? '').trim();
const num = (fd: FormData, k: string) => {
  const v = str(fd, k).replace(/\s/g, '').replace(',', '.');
  return v === '' ? undefined : Number(v);
};
const bool = (fd: FormData, k: string) => fd.get(k) === 'on' || fd.get(k) === 'true';

/* ------------------------------------------------------------------ */
/* Orders (sales, admin)                                               */
/* ------------------------------------------------------------------ */
const orderStatuses = ['new', 'confirmed', 'awaiting_payment', 'paid', 'stringing', 'shipped', 'ready', 'completed', 'cancelled'] as const satisfies readonly OrderStatus[];

export async function updateOrder(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requireStaff(can.orders);
  if (!u) return no('Недостатньо прав');
  const id = str(fd, 'id');
  const status = z.enum(orderStatuses).safeParse(str(fd, 'status'));
  if (!status.success) return no('Невідомий статус');
  const ttn = str(fd, 'ttn').replace(/\D/g, '');
  if (ttn && ttn.length !== 14) return no('ТТН Нової пошти має 14 цифр');
  const note = str(fd, 'note').slice(0, 500);
  const o = db().orders.find((x) => x.id === id);
  if (!o) return no('Замовлення не знайдено');
  const prev = o.status;
  if (prev === 'cancelled' && status.data !== 'cancelled') return no('Скасоване замовлення не можна відновити — створіть нове');
  tx((d) => {
    const x = d.orders.find((y) => y.id === id)!;
    if (ttn) x.ttn = ttn;
    if (status.data !== prev || note) x.history.push({ at: now(), status: status.data, by: u.name, note: note || undefined });
    x.status = status.data;
    if (status.data === 'paid' && x.payment) x.payment.status = 'paid';
    // cancelled orders give stock back
    if (status.data === 'cancelled' && prev !== 'cancelled') {
      for (const l of x.lines) {
        const p = getProductById(l.productId);
        const v = p?.variants.find((vv) => vv.id === l.variantId);
        if (!p || !v || p.type === 'gift-card') continue;
        const ov = (d.productOverrides[p.id] ||= {});
        (ov.stock ||= {})[v.id] = v.stock + l.qty;
      }
      if (x.userId && x.bonusUsed > 0) {
        const cu = d.users.find((y) => y.id === x.userId);
        if (cu) {
          cu.bonus += x.bonusUsed;
          d.bonusTx.unshift({ id: uid(), userId: cu.id, createdAt: now(), amount: x.bonusUsed, reason: 'refund', orderId: x.id });
        }
      }
    }
  });
  if (status.data === 'completed') creditBonus(id);
  let mail = '';
  if (status.data !== prev && o.customer.email) {
    const dd = getDict(o.locale);
    const label = dd.orderStatus[status.data];
    const sent = await emailCustomer(o.customer.email, `TOPSPIN · №${o.id}: ${label}`, `<p>${label}</p>${ttn ? `<p>ТТН: ${ttn}</p>` : ''}`);
    mail = sent ? ' Клієнту надіслано email.' : ' Email клієнту не надіслано (сервіс не підключено).';
  }
  refresh();
  return ok(`Збережено.${mail}`);
}

/* ------------------------------------------------------------------ */
/* Bookings (sales, admin)                                             */
/* ------------------------------------------------------------------ */
const bookingStatuses = ['new', 'received', 'in_progress', 'ready', 'collected', 'cancelled'] as const satisfies readonly BookingStatus[];

export async function updateBooking(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requireStaff(can.orders);
  if (!u) return no('Недостатньо прав');
  const id = str(fd, 'id');
  const st = z.enum(bookingStatuses).safeParse(str(fd, 'status'));
  if (!st.success) return no('Невідомий статус');
  const b = db().bookings.find((x) => x.id === id);
  if (!b) return no('Запис не знайдено');
  const prev = b.status;
  tx((d) => {
    d.bookings.find((x) => x.id === id)!.status = st.data;
  });
  let mail = '';
  if (st.data === 'ready' && prev !== 'ready' && b.customer.email) {
    const sent = await emailCustomer(b.customer.email, `TOPSPIN · запис S${b.id}: ракетка готова`, '<p>Ваша ракетка готова. Чекаємо в шоурумі: вул. Антоновича, 48.</p>');
    mail = sent ? ' Клієнту надіслано email.' : ' Email не надіслано (сервіс не підключено) — зателефонуйте клієнту.';
  }
  refresh();
  return ok(`Статус: ${getDict('uk').bookingStatus[st.data]}.${mail}`);
}

/* ------------------------------------------------------------------ */
/* Leads & subscriptions (sales, admin)                                */
/* ------------------------------------------------------------------ */
export async function updateLead(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requireStaff(can.orders);
  if (!u) return no('Недостатньо прав');
  const id = str(fd, 'id');
  const st = z.enum(['new', 'in_progress', 'done']).safeParse(str(fd, 'status'));
  if (!st.success) return no('Невідомий статус');
  const approveCoach = fd.get('approveCoach') === '1';
  let msg = 'Збережено.';
  tx((d) => {
    const l = d.leads.find((x) => x.id === id);
    if (!l) return;
    l.status = st.data;
    if (approveCoach && l.kind === 'coach' && l.userId) {
      const cu = d.users.find((x) => x.id === l.userId);
      if (cu && cu.role === 'customer') {
        cu.role = 'coach';
        l.status = 'done';
        msg = `${cu.name} тепер має тренерські ціни.`;
      }
    }
  });
  refresh();
  return ok(msg);
}

export async function notifySubscribers(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requireStaff(can.orders);
  if (!u) return no('Недостатньо прав');
  const productId = str(fd, 'productId');
  const manual = fd.get('manual') === '1';
  const id = str(fd, 'id');
  const p = getProductById(productId);
  if (!p) return no('Товар не знайдено');
  const subs = db().subscriptions.filter((s) => s.status === 'waiting' && s.productId === productId && (!id || s.id === id));
  if (!subs.length) return no('Немає підписників, що чекають');
  if (manual) {
    tx((d) => d.subscriptions.forEach((s) => { if (subs.some((x) => x.id === s.id)) s.status = 'notified'; }));
    refresh();
    return ok('Позначено як повідомлено.');
  }
  if (!p.variants.some((v) => v.stock > 0)) return no('Товару ще немає в наявності');
  let sent = 0;
  for (const s of subs) {
    if (!s.contact.includes('@')) continue;
    const r = await emailCustomer(s.contact, `TOPSPIN · ${p.name} знову в наявності`, `<p>${p.name} знову в наявності: https://topspin.ua/product/${p.slug}</p>`);
    if (r) {
      sent++;
      tx((d) => { const x = d.subscriptions.find((y) => y.id === s.id); if (x) x.status = 'notified'; });
    }
  }
  refresh();
  const phones = subs.filter((s) => !s.contact.includes('@')).length;
  return sent ? ok(`Надіслано листів: ${sent}.${phones ? ` Ще ${phones} — телефони, зателефонуйте вручну.` : ''}`) : no(`Листи не надіслано: email-сервіс не підключено або контакти — телефони (${phones}). Повідомте вручну й позначте.`);
}

/* ------------------------------------------------------------------ */
/* Catalog (content, admin)                                            */
/* ------------------------------------------------------------------ */
export async function updateProduct(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requireStaff(can.catalog);
  if (!u) return no('Недостатньо прав');
  const id = str(fd, 'id');
  const p = getProductById(id);
  if (!p) return no('Товар не знайдено');
  const price = num(fd, 'price');
  const oldPrice = num(fd, 'oldPrice');
  if (!price || !Number.isFinite(price) || price < 1) return no('Вкажіть ціну');
  if (oldPrice !== undefined && (!Number.isFinite(oldPrice) || oldPrice <= price)) return no('Стара ціна має бути більшою за нову (або залиште порожньою)');
  const stock: Record<string, number> = {};
  for (const v of p.variants) {
    const s = num(fd, `stock:${v.id}`);
    if (s === undefined || !Number.isFinite(s) || s < 0) return no(`Перевірте залишок для ${v.sku}`);
    stock[v.id] = Math.round(s);
  }
  const tagline = { uk: str(fd, 'tagline_uk'), en: str(fd, 'tagline_en') };
  const description = { uk: str(fd, 'description_uk'), en: str(fd, 'description_en') };
  if (!tagline.uk || !description.uk) return no('Український опис і слоган обов’язкові');
  tx((d) => {
    const o = (d.productOverrides[id] ||= {});
    o.price = Math.round(price);
    o.oldPrice = oldPrice === undefined ? null : Math.round(oldPrice);
    o.isNew = bool(fd, 'isNew');
    o.isHit = bool(fd, 'isHit');
    o.hidden = bool(fd, 'hidden');
    o.stock = stock;
    o.tagline = { uk: tagline.uk, en: tagline.en || tagline.uk };
    o.description = { uk: description.uk, en: description.en || description.uk };
    o.updatedAt = now();
    o.updatedBy = u.name;
  });
  refresh();
  const waiting = db().subscriptions.filter((s) => s.productId === id && s.status === 'waiting').length;
  return ok(`Збережено.${waiting && Object.values(stock).some((s) => s > 0) ? ` ${waiting} підписників чекають на цей товар — повідомте їх у розділі «Підписки».` : ''}`);
}

export async function resetProduct(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requireStaff(can.catalog);
  if (!u) return no('Недостатньо прав');
  const id = str(fd, 'id');
  tx((d) => { delete d.productOverrides[id]; });
  refresh();
  return ok('Повернуто дані з каталогу (BAS/1С).');
}

/* ------------------------------------------------------------------ */
/* Banners, blog, reviews (content, admin)                             */
/* ------------------------------------------------------------------ */
export async function saveBanner(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requireStaff(can.content);
  if (!u) return no('Недостатньо прав');
  const id = str(fd, 'id') || `bn-${uid().slice(0, 8)}`;
  const theme = z.enum(['court', 'clay', 'graphite', 'ball']).safeParse(str(fd, 'theme'));
  if (!theme.success) return no('Оберіть тему');
  const l = (k: string) => ({ uk: str(fd, `${k}_uk`), en: str(fd, `${k}_en`) || str(fd, `${k}_uk`) });
  const title = l('title');
  if (!title.uk) return no('Заголовок обов’язковий');
  const link = str(fd, 'href');
  if (!link.startsWith('/')) return no('Посилання має починатися з «/» (внутрішня сторінка)');
  const image = str(fd, 'image');
  if (!/^\/img\/[\w\-/]+\.(webp|png|jpg|svg)$/.test(image)) return no('Оберіть зображення');
  const until = str(fd, 'until');
  if (until && !/^\d{4}-\d{2}-\d{2}$/.test(until)) return no('Дата у форматі РРРР-ММ-ДД');
  tx((d) => {
    const b = { id, title, text: l('text'), cta: l('cta'), kicker: l('kicker'), href: link, image, theme: theme.data, active: bool(fd, 'active'), order: num(fd, 'order') ?? 99, until: until || undefined };
    const i = d.banners.findIndex((x) => x.id === id);
    if (i >= 0) d.banners[i] = b;
    else d.banners.push(b);
  });
  refresh();
  return ok('Банер збережено.');
}

export async function deleteBanner(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requireStaff(can.content);
  if (!u) return no('Недостатньо прав');
  const id = str(fd, 'id');
  tx((d) => { d.banners = d.banners.filter((b) => b.id !== id); });
  refresh();
  return ok('Банер видалено.');
}

/** Body markup: “## ” heading, “> ” quote, “- ” list item, blank line between paragraphs. */
function parseBody(uk: string, en: string): Block[] | string {
  const split = (t: string) => t.replace(/\r/g, '').split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  const a = split(uk);
  const b = split(en);
  if (!a.length) return 'Текст статті порожній';
  if (b.length && b.length !== a.length) return `Блоків в англійській версії: ${b.length}, в українській: ${a.length}. Вони мають відповідати один одному.`;
  const kind = (s: string) => (s.startsWith('## ') ? 'h2' : s.startsWith('> ') ? 'quote' : s.split('\n').every((x) => x.trim().startsWith('- ')) ? 'ul' : 'p');
  const out: Block[] = [];
  for (let i = 0; i < a.length; i++) {
    const k = kind(a[i]);
    const e = b[i] ?? a[i];
    if (b.length && kind(e) !== k) return `Блок ${i + 1}: тип в українській і англійській версіях різний`;
    if (k === 'ul') out.push({ t: 'ul', uk: a[i].split('\n').map((x) => x.trim().slice(2)), en: e.split('\n').map((x) => x.trim().slice(2)) });
    else {
      const strip = (s: string) => (k === 'p' ? s.replace(/\n/g, ' ') : s.slice(2).replace(/\n/g, ' '));
      out.push({ t: k, uk: strip(a[i]), en: strip(e) });
    }
  }
  return out;
}

export async function savePost(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requireStaff(can.content);
  if (!u) return no('Недостатньо прав');
  const original = str(fd, 'original');
  const slug = str(fd, 'slug').toLowerCase();
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return no('Адреса (slug): латиниця, цифри й дефіси');
  if (slug !== original && db().posts.some((p) => p.slug === slug)) return no('Стаття з такою адресою вже існує');
  const tag = z.enum(['tips', 'gear', 'kids', 'club']).safeParse(str(fd, 'tag'));
  const author = z.enum(['maksym', 'olena']).safeParse(str(fd, 'author'));
  if (!tag.success || !author.success) return no('Оберіть тему й автора');
  const title = { uk: str(fd, 'title_uk'), en: str(fd, 'title_en') };
  const excerpt = { uk: str(fd, 'excerpt_uk'), en: str(fd, 'excerpt_en') };
  if (!title.uk || !excerpt.uk) return no('Заголовок і анонс обов’язкові');
  const body = parseBody(str(fd, 'body_uk'), str(fd, 'body_en'));
  if (typeof body === 'string') return no(body);
  const date = str(fd, 'date');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return no('Дата у форматі РРРР-ММ-ДД');
  const cover = str(fd, 'cover');
  if (!/^\/img\/[\w\-/]+\.(webp|png|jpg)$/.test(cover)) return no('Оберіть обкладинку');
  const known = new Set(getProducts({ includeHidden: true }).map((p) => p.slug));
  const products = str(fd, 'products').split(/[\s,]+/).filter(Boolean);
  const bad = products.filter((s) => !known.has(s));
  if (bad.length) return no(`Невідомі товари: ${bad.join(', ')}`);
  const words = body.reduce((n, b) => n + (Array.isArray(b.uk) ? b.uk.join(' ') : b.uk).split(/\s+/).length, 0);
  tx((d) => {
    const prev = d.posts.find((p) => p.slug === (original || slug));
    const post = {
      slug, title: { uk: title.uk, en: title.en || title.uk }, excerpt: { uk: excerpt.uk, en: excerpt.en || excerpt.uk },
      cover, coverBg: /^#[0-9a-f]{6}$/i.test(str(fd, 'coverBg')) ? str(fd, 'coverBg') : prev?.coverBg ?? '#1e4d3a',
      tag: tag.data, author: author.data, date, readMin: Math.max(1, Math.round(words / 180)), products, body, published: bool(fd, 'published'),
    };
    if (prev) Object.assign(prev, post);
    else d.posts.unshift(post);
  });
  refresh();
  if (original !== slug) redirect(`/admin/blog/${slug}`);
  return ok(bool(fd, 'published') ? 'Статтю збережено й опубліковано.' : 'Збережено як чернетку.');
}

export async function deletePost(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requireStaff(can.content);
  if (!u) return no('Недостатньо прав');
  const slug = str(fd, 'slug');
  tx((d) => { d.posts = d.posts.filter((p) => p.slug !== slug); });
  refresh();
  redirect('/admin/blog');
}

export async function moderateReview(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requireStaff(can.content);
  if (!u) return no('Недостатньо прав');
  const id = str(fd, 'id');
  const st = z.enum(['approved', 'rejected', 'pending']).safeParse(str(fd, 'status'));
  if (!st.success) return no('Невідомий статус');
  const reply = str(fd, 'reply').slice(0, 800);
  tx((d) => {
    const r = d.reviews.find((x) => x.id === id);
    if (!r) return;
    r.status = st.data;
    r.reply = reply || undefined;
  });
  refresh();
  return ok(st.data === 'approved' ? 'Відгук опубліковано.' : st.data === 'rejected' ? 'Відгук відхилено.' : 'Збережено.');
}

/* ------------------------------------------------------------------ */
/* Admin only                                                          */
/* ------------------------------------------------------------------ */
export async function savePromo(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requireStaff(can.users);
  if (!u) return no('Лише для адміністратора');
  const code = str(fd, 'code').toUpperCase();
  if (!/^[A-Z0-9]{3,20}$/.test(code)) return no('Код: 3–20 латинських літер або цифр');
  const type = z.enum(['percent', 'fixed']).safeParse(str(fd, 'type'));
  const value = num(fd, 'value');
  if (!type.success || !value || value <= 0 || (type.data === 'percent' && value > 50)) return no('Знижка: до 50% або сума в гривнях');
  const expiresAt = str(fd, 'expiresAt');
  if (expiresAt && !/^\d{4}-\d{2}-\d{2}$/.test(expiresAt)) return no('Дата у форматі РРРР-ММ-ДД');
  const category = str(fd, 'category');
  tx((d) => {
    const prev = d.promoCodes.find((c) => c.code === code);
    const c = {
      code, type: type.data, value: Math.round(value), minTotal: num(fd, 'minTotal') || undefined, category: category || undefined,
      firstOrderOnly: bool(fd, 'firstOrderOnly'), active: bool(fd, 'active'), expiresAt: expiresAt || undefined, uses: prev?.uses ?? 0,
      description: { uk: str(fd, 'description_uk') || code, en: str(fd, 'description_en') || str(fd, 'description_uk') || code },
    };
    if (prev) Object.assign(prev, c);
    else d.promoCodes.push(c);
  });
  refresh();
  return ok(`Промокод ${code} збережено.`);
}

export async function setUserRole(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requireStaff(can.users);
  if (!u) return no('Лише для адміністратора');
  const id = str(fd, 'id');
  const role = z.enum(['customer', 'coach', 'content', 'sales', 'admin']).safeParse(str(fd, 'role'));
  if (!role.success) return no('Невідома роль');
  if (id === u.id && role.data !== 'admin') return no('Не можна зняти роль адміністратора із себе');
  tx((d) => {
    const x = d.users.find((y) => y.id === id);
    if (x) x.role = role.data as Role;
  });
  refresh();
  return ok('Роль оновлено.');
}

export async function runBasSync(_: ActionState): Promise<ActionState> {
  const u = await requireStaff(can.integrations);
  if (!u) return no('Лише для адміністратора');
  const r = await syncFromBas();
  if (r.ok) refresh();
  return r.ok ? ok(`Оновлено позицій: ${r.updated}. Невідомих артикулів: ${r.unknown.length}.`) : no(`Синхронізація не виконана: ${r.message}`);
}

/** CSV: header row with “sku” and “stock” and/or “price”; “;” or “,” separators (BAS/1С export). */
export async function importStockCsv(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requireStaff(can.catalog);
  if (!u) return no('Недостатньо прав');
  const f = fd.get('file');
  if (!(f instanceof File) || !f.size) return no('Оберіть CSV-файл');
  if (f.size > 2_000_000) return no('Файл завеликий (до 2 МБ)');
  const text = (await f.text()).replace(/^﻿/, '');
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) return no('У файлі немає рядків з даними');
  const sep = lines[0].includes(';') ? ';' : ',';
  const head = lines[0].split(sep).map((h) => h.trim().toLowerCase().replace(/"/g, ''));
  const iSku = head.findIndex((h) => ['sku', 'артикул', 'код'].includes(h));
  const iStock = head.findIndex((h) => ['stock', 'залишок', 'кількість', 'qty'].includes(h));
  const iPrice = head.findIndex((h) => ['price', 'ціна'].includes(h));
  if (iSku < 0 || (iStock < 0 && iPrice < 0)) return no('Потрібні колонки sku та stock і/або price');
  const n = (s?: string) => (s === undefined || s.trim() === '' ? undefined : Number(s.replace(/"/g, '').replace(/\s/g, '').replace(',', '.')));
  const rows = lines.slice(1).map((l) => l.split(sep)).map((c) => ({ sku: (c[iSku] ?? '').replace(/"/g, '').trim(), stock: iStock >= 0 ? n(c[iStock]) : undefined, price: iPrice >= 0 ? n(c[iPrice]) : undefined }))
    .filter((r) => r.sku && (r.stock === undefined || Number.isFinite(r.stock)) && (r.price === undefined || Number.isFinite(r.price)));
  const r = applyStockRows(rows, `csv:${u.name}`);
  tx((d) => d.integrationsLog.unshift({ at: now(), integration: 'csv', ok: true, message: `${u.name}: updated ${r.updated}, unknown ${r.unknown.length}` }));
  refresh();
  return ok(`Оновлено: ${r.updated}.${r.unknown.length ? ` Невідомі артикули (${r.unknown.length}): ${r.unknown.slice(0, 8).join(', ')}${r.unknown.length > 8 ? '…' : ''}` : ''}`);
}
