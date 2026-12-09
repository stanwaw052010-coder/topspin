import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/server/db';
import { can, requireStaff } from '@/lib/server/auth';
import { brandName, getProductById } from '@/lib/server/catalog';
import { seedProducts } from '@/lib/data/products';
import { resetProduct, updateProduct } from '../../actions';
import { ActionForm, Submit } from '@/components/admin/forms';
import { Card, NoAccess, PageHead, uah } from '@/components/admin/ui';

export const metadata = { title: 'Товар' };

export default async function ProductEdit({ params }: { params: Promise<{ id: string }> }) {
  const u = await requireStaff(can.catalog);
  if (!u) return <NoAccess />;
  const { id } = await params;
  const p = getProductById(id);
  if (!p) notFound();
  const o = db().productOverrides[id];
  const base = seedProducts.find((x) => x.id === id);
  const waiting = db().subscriptions.filter((s) => s.productId === id && s.status === 'waiting').length;
  const vLabel = (v: (typeof p.variants)[number]) => [v.grip, v.size, p.colors?.find((c) => c.id === v.color)?.name.uk].filter(Boolean).join(' · ') || 'Єдиний варіант';
  const chk = 'flex items-center gap-3 rounded-[0.6rem] border border-line px-4 py-3 font-semibold has-[:checked]:border-court has-[:checked]:bg-court-50';

  return (
    <div className="space-y-6">
      <Link href="/admin/products" className="link-u font-semibold">← Усі товари</Link>
      <PageHead
        title={`${brandName(p.brand)} ${p.name}`}
        lead={<>{p.sku} · {o?.updatedAt ? `змінено ${new Date(o.updatedAt).toLocaleString('uk-UA')} (${o.updatedBy})` : 'дані з каталогу'}{waiting > 0 && <> · <Link href="/admin/subscriptions" className="font-semibold text-court underline">{waiting} чекають надходження</Link></>}</>}
        actions={<Link href={`/product/${p.slug}`} target="_blank" className="btn btn-outline btn-sm">Відкрити на сайті ↗</Link>}
      />
      <ActionForm action={updateProduct} className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <input type="hidden" name="id" value={p.id} />
        <div className="space-y-4 xl:col-span-2">
          <Card title="Ціна">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block"><span className="label">Ціна, ₴</span><input name="price" defaultValue={p.price} inputMode="numeric" required className="field" /></label>
              <label className="block"><span className="label">Стара ціна, ₴ <span className="font-normal opacity-70">(для знижки)</span></span><input name="oldPrice" defaultValue={p.oldPrice ?? ''} inputMode="numeric" className="field" /></label>
            </div>
            {base && base.price !== p.price && <p className="mt-3 text-[0.95rem] text-ink-soft">У каталозі BAS: {uah(base.price)}</p>}
          </Card>
          <Card title="Залишки за варіантами">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {p.variants.map((v) => (
                <label key={v.id} className="block rounded-[0.7rem] bg-milk p-3">
                  <span className="label">{vLabel(v)} <span className="block text-[0.82rem] font-normal text-ink-soft">{v.sku}</span></span>
                  <input name={`stock:${v.id}`} defaultValue={v.stock} inputMode="numeric" className="field" />
                </label>
              ))}
            </div>
          </Card>
          <Card title="Тексти">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <label className="block"><span className="label">Слоган (UA)</span><input name="tagline_uk" defaultValue={p.tagline.uk} required className="field" /></label>
              <label className="block"><span className="label">Tagline (EN)</span><input name="tagline_en" defaultValue={p.tagline.en} className="field" /></label>
              <label className="block"><span className="label">Опис (UA)</span><textarea name="description_uk" defaultValue={p.description.uk} rows={7} required className="field" /></label>
              <label className="block"><span className="label">Description (EN)</span><textarea name="description_en" defaultValue={p.description.en} rows={7} className="field" /></label>
            </div>
          </Card>
        </div>
        <div className="space-y-4">
          <Card>
            <div className="relative aspect-square overflow-hidden rounded-[0.8rem] bg-milk"><Image src={p.images[0]} alt="" fill priority sizes="22rem" className="object-contain p-4" /></div>
          </Card>
          <Card title="Позначки">
            <div className="space-y-2">
              <label className={chk}><input type="checkbox" name="isNew" defaultChecked={!!p.isNew} className="size-5 accent-court" />Новинка</label>
              <label className={chk}><input type="checkbox" name="isHit" defaultChecked={!!p.isHit} className="size-5 accent-court" />Хіт продажів</label>
              <label className={chk}><input type="checkbox" name="hidden" defaultChecked={!!p.hidden} className="size-5 accent-court" />Приховати з сайту</label>
            </div>
          </Card>
          <div className="sticky top-6 space-y-2">
            <Submit className="btn btn-primary btn-block btn-lg">Зберегти зміни</Submit>
          </div>
        </div>
      </ActionForm>
      {o && (
        <ActionForm action={resetProduct} confirm="Скасувати всі ручні зміни цього товару?">
          <input type="hidden" name="id" value={p.id} />
          <Submit className="btn btn-outline btn-sm">Скасувати ручні зміни</Submit>
        </ActionForm>
      )}
    </div>
  );
}
