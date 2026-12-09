import { db, type PromoCode } from '@/lib/server/db';
import { can, requireStaff } from '@/lib/server/auth';
import { categoryMap, navCategories } from '@/lib/data/categories';
import { savePromo } from '../actions';
import { ActionForm, Submit } from '@/components/admin/forms';
import { NoAccess, PageHead, Pill, uah } from '@/components/admin/ui';

export const metadata = { title: 'Промокоди' };

function PromoForm({ c }: { c?: PromoCode }) {
  const chk = 'flex items-center gap-3 rounded-[0.6rem] border border-line px-4 py-3 font-semibold has-[:checked]:border-court has-[:checked]:bg-court-50';
  return (
    <ActionForm action={savePromo} resetOnOk={!c} className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      <label className="block"><span className="label">Код</span><input name="code" defaultValue={c?.code} readOnly={!!c} required className="field uppercase" placeholder="SPRING10" /></label>
      <label className="block"><span className="label">Тип</span><select name="type" defaultValue={c?.type ?? 'percent'} className="field"><option value="percent">Відсоток</option><option value="fixed">Сума, ₴</option></select></label>
      <label className="block"><span className="label">Знижка</span><input name="value" defaultValue={c?.value} inputMode="numeric" required className="field" /></label>
      <label className="block"><span className="label">Мінімальна сума, ₴</span><input name="minTotal" defaultValue={c?.minTotal} inputMode="numeric" className="field" /></label>
      <label className="block"><span className="label">Лише категорія</span><select name="category" defaultValue={c?.category ?? ''} className="field"><option value="">Увесь каталог</option>{navCategories.map((k) => <option key={k} value={k}>{categoryMap[k].name.uk}</option>)}</select></label>
      <label className="block"><span className="label">Діє до</span><input type="date" name="expiresAt" defaultValue={c?.expiresAt} className="field" /></label>
      <label className={`${chk} self-end`}><input type="checkbox" name="firstOrderOnly" defaultChecked={c?.firstOrderOnly} className="size-5 accent-court" />Лише перше замовлення</label>
      <label className={`${chk} self-end`}><input type="checkbox" name="active" defaultChecked={c ? c.active : true} className="size-5 accent-court" />Активний</label>
      <label className="block md:col-span-2"><span className="label">Опис для сайту (UA)</span><input name="description_uk" defaultValue={c?.description.uk} className="field" /></label>
      <label className="block md:col-span-2"><span className="label">Description (EN)</span><input name="description_en" defaultValue={c?.description.en} className="field" /></label>
      <div className="md:col-span-2 xl:col-span-4"><Submit className="btn btn-primary">{c ? 'Зберегти' : 'Створити промокод'}</Submit></div>
    </ActionForm>
  );
}

export default async function Promo() {
  const u = await requireStaff(can.users);
  if (!u) return <NoAccess />;
  const today = new Date().toISOString().slice(0, 10);
  const codes = db().promoCodes;
  return (
    <div className="space-y-6">
      <PageHead title="Промокоди" lead="Активні коди автоматично з’являються на сторінці «Акції». Коди не сумуються; знижка у відсотках — до 50%." />
      <ul className="space-y-3">
        {codes.map((c) => {
          const expired = !!c.expiresAt && c.expiresAt < today;
          return (
            <li key={c.code}>
              <details className="group rounded-[1rem] bg-white">
                <summary className="flex cursor-pointer list-none flex-wrap items-center gap-4 p-4 [&::-webkit-details-marker]:hidden">
                  <span className="rounded-[0.5rem] border-2 border-dashed border-graphite px-3 py-1 font-display text-[1.15rem] font-bold">{c.code}</span>
                  <span className="min-w-0 flex-1"><span className="block font-semibold">{c.type === 'percent' ? `−${c.value}%` : `−${uah(c.value)}`} · {c.description.uk}</span><span className="text-[0.92rem] text-ink-soft">використано {c.uses} раз{c.minTotal ? ` · від ${uah(c.minTotal)}` : ''}{c.category ? ` · ${categoryMap[c.category as keyof typeof categoryMap]?.name.uk ?? c.category}` : ''}{c.expiresAt ? ` · до ${c.expiresAt}` : ''}</span></span>
                  <Pill status={c.active && !expired ? 'approved' : 'skipped'}>{expired ? 'завершився' : c.active ? 'активний' : 'вимкнений'}</Pill>
                  <span className="text-[0.95rem] font-semibold text-court group-open:hidden">Редагувати</span>
                </summary>
                <div className="border-t border-line p-5"><PromoForm c={c} /></div>
              </details>
            </li>
          );
        })}
      </ul>
      <section className="rounded-[1rem] bg-white p-5 sm:p-6">
        <h2 className="mb-4 text-[1.2rem] font-bold">Новий промокод</h2>
        <PromoForm />
      </section>
    </div>
  );
}
