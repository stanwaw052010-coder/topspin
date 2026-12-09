import Image from 'next/image';
import Link from 'next/link';
import { db } from '@/lib/server/db';
import { can, requireStaff } from '@/lib/server/auth';
import { brandName, getProducts } from '@/lib/server/catalog';
import { categoryMap, navCategories } from '@/lib/data/categories';
import { Empty, NoAccess, PageHead, Tabs, uah } from '@/components/admin/ui';
import { CsvImport } from '@/components/admin/CsvImport';

export const metadata = { title: 'Товари' };
const PER = 40;

export default async function Products({ searchParams }: { searchParams: Promise<{ q?: string; cat?: string; stock?: string; page?: string }> }) {
  const u = await requireStaff(can.catalog);
  if (!u) return <NoAccess />;
  const sp = await searchParams;
  const q = (sp.q ?? '').trim().toLowerCase();
  const cat = sp.cat ?? 'all';
  const stock = sp.stock ?? 'all';
  const overrides = db().productOverrides;
  const all = getProducts({ includeHidden: true });
  const total = (p: (typeof all)[number]) => p.variants.reduce((s, v) => s + v.stock, 0);
  const isOut = (p: (typeof all)[number]) => p.type !== 'gift-card' && total(p) === 0;
  const isLow = (p: (typeof all)[number]) => p.variants.some((v) => v.stock > 0 && v.stock <= 2);
  const list = all
    .filter((p) => cat === 'all' || p.category === cat)
    .filter((p) => (stock === 'out' ? isOut(p) : stock === 'low' ? isLow(p) : stock === 'hidden' ? p.hidden : stock === 'sale' ? !!p.oldPrice : true))
    .filter((p) => !q || `${p.name} ${brandName(p.brand)} ${p.sku} ${p.variants.map((v) => v.sku).join(' ')}`.toLowerCase().includes(q));
  const page = Math.max(1, Math.min(Math.ceil(list.length / PER) || 1, Number(sp.page) || 1));
  const rows = list.slice((page - 1) * PER, page * PER);
  const link = (o: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const m = { q: sp.q, cat, stock, ...o };
    for (const [k, v] of Object.entries(m)) if (v && v !== 'all' && !(k === 'page' && v === '1')) p.set(k, v);
    return `/admin/products${p.size ? `?${p}` : ''}`;
  };

  return (
    <div className="space-y-6">
      <PageHead
        title="Товари й залишки"
        lead="Залишки й ціни щогодини приходять із BAS/1С. Тут можна виправити їх вручну, змінити тексти й позначки. Ручні зміни мають пріоритет до наступної синхронізації цього артикулу."
        actions={<a href="#csv" className="btn btn-outline btn-sm">Імпорт CSV</a>}
      />
      <form className="flex max-w-xl gap-2" role="search">
        {cat !== 'all' && <input type="hidden" name="cat" value={cat} />}
        {stock !== 'all' && <input type="hidden" name="stock" value={stock} />}
        <label className="flex-1"><span className="sr-only">Пошук</span><input name="q" defaultValue={sp.q} placeholder="Назва, бренд або артикул" className="field" /></label>
        <button className="btn btn-dark">Знайти</button>
      </form>
      <Tabs active={cat} items={[{ key: 'all', label: 'Усі категорії', href: link({ cat: 'all', page: '1' }), count: all.length }, ...navCategories.map((c) => ({ key: c, label: categoryMap[c].name.uk, href: link({ cat: c, page: '1' }), count: all.filter((p) => p.category === c).length }))]} />
      <Tabs active={stock} items={[
        { key: 'all', label: 'Будь-який залишок', href: link({ stock: 'all', page: '1' }) },
        { key: 'out', label: 'Немає в наявності', href: link({ stock: 'out', page: '1' }), count: all.filter(isOut).length },
        { key: 'low', label: 'Закінчуються (≤ 2)', href: link({ stock: 'low', page: '1' }), count: all.filter(isLow).length },
        { key: 'sale', label: 'Зі знижкою', href: link({ stock: 'sale', page: '1' }), count: all.filter((p) => p.oldPrice).length },
        { key: 'hidden', label: 'Приховані', href: link({ stock: 'hidden', page: '1' }), count: all.filter((p) => p.hidden).length },
      ]} />
      {rows.length ? (
        <div className="overflow-x-auto rounded-[1rem] bg-white">
          <table className="w-full min-w-[56rem] text-left text-[0.98rem]">
            <thead className="border-b border-line text-[0.88rem] text-ink-soft">
              <tr>{['Товар', 'Категорія', 'Ціна', 'Залишок', 'Позначки', 'Змінено'].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((p) => {
                const o = overrides[p.id];
                const t = total(p);
                return (
                  <tr key={p.id} className={`hover:bg-milk/60 ${p.hidden ? 'opacity-60' : ''}`}>
                    <td className="px-4 py-2.5">
                      <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3">
                        <Image src={p.images[0]} alt="" width={48} height={48} className="size-12 flex-none rounded-[0.5rem] bg-milk object-contain p-0.5" />
                        <span><span className="block font-semibold hover:underline">{brandName(p.brand)} {p.name}</span><span className="text-[0.88rem] text-ink-soft">{p.sku} · {p.variants.length} вар.</span></span>
                      </Link>
                    </td>
                    <td className="px-4 py-2.5">{categoryMap[p.category]?.name.uk}</td>
                    <td className="px-4 py-2.5 tabular"><span className="font-semibold">{uah(p.price)}</span>{p.oldPrice && <span className="block text-[0.88rem] text-ink-soft line-through">{uah(p.oldPrice)}</span>}</td>
                    <td className="px-4 py-2.5 tabular">{p.type === 'gift-card' ? '∞' : <><span className={t === 0 ? 'font-semibold text-clay-700' : ''}>{t === 0 ? 'немає' : `${t} шт.`}</span>{t > 0 && isLow(p) && <span className="block text-[0.85rem] text-clay-700">є варіанти ≤ 2</span>}</>}</td>
                    <td className="px-4 py-2.5">
                      <span className="flex flex-wrap gap-1">
                        {p.isNew && <span className="badge badge-new">Новинка</span>}
                        {p.isHit && <span className="badge badge-hit">Хіт</span>}
                        {p.oldPrice && <span className="badge badge-sale">Знижка</span>}
                        {p.testDrive && <span className="badge badge-test">Тест</span>}
                        {p.hidden && <span className="badge badge-soft">Приховано</span>}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-[0.9rem] text-ink-soft">{o?.updatedAt ? `${new Date(o.updatedAt).toLocaleDateString('uk-UA')} · ${o.updatedBy}` : 'каталог'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : <Empty text="Нічого не знайдено." />}
      {list.length > PER && (
        <nav className="flex items-center justify-between" aria-label="Сторінки">
          <span className="text-ink-soft">{(page - 1) * PER + 1}–{Math.min(page * PER, list.length)} з {list.length}</span>
          <span className="flex gap-2">
            {page > 1 && <Link href={link({ page: String(page - 1) })} className="btn btn-outline btn-sm">← Назад</Link>}
            {page * PER < list.length && <Link href={link({ page: String(page + 1) })} className="btn btn-outline btn-sm">Далі →</Link>}
          </span>
        </nav>
      )}
      <section id="csv" className="scroll-mt-6 rounded-[1rem] bg-white p-5 sm:p-6">
        <h2 className="mb-3 text-[1.2rem] font-bold">Імпорт залишків і цін із CSV</h2>
        <CsvImport />
      </section>
    </div>
  );
}
