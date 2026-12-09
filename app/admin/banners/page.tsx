import { db } from '@/lib/server/db';
import { can, requireStaff } from '@/lib/server/auth';
import { mediaLibrary } from '@/lib/server/media';
import type { Banner } from '@/lib/data/banners';
import { deleteBanner, saveBanner } from '../actions';
import { ActionForm, Submit } from '@/components/admin/forms';
import { ImagePick } from '@/components/admin/ImagePick';
import { NoAccess, PageHead, Pill } from '@/components/admin/ui';

export const metadata = { title: 'Банери' };
const themes = { court: 'Корт (зелений)', graphite: 'Графіт', ball: 'М’яч (жовтий)', clay: 'Ґрунт (теракота)' } as const;
const themeBg = { court: '#1E4D3A', graphite: '#1C1F1E', ball: '#D7F24A', clay: '#C8653A' } as const;

function BannerForm({ b, images }: { b?: Banner; images: string[] }) {
  const f = (k: 'title' | 'text' | 'cta' | 'kicker', l: string, area = false) => (
    <>
      <label className="block"><span className="label">{l} (UA)</span>{area ? <textarea name={`${k}_uk`} defaultValue={b?.[k].uk} rows={2} className="field" /> : <input name={`${k}_uk`} defaultValue={b?.[k].uk} className="field" />}</label>
      <label className="block"><span className="label">{l} (EN)</span>{area ? <textarea name={`${k}_en`} defaultValue={b?.[k].en} rows={2} className="field" /> : <input name={`${k}_en`} defaultValue={b?.[k].en} className="field" />}</label>
    </>
  );
  return (
    <ActionForm action={saveBanner} resetOnOk={!b} className="space-y-4">
      {b && <input type="hidden" name="id" value={b.id} />}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {f('kicker', 'Надзаголовок')}
        {f('title', 'Заголовок')}
        {f('text', 'Текст', true)}
        {f('cta', 'Кнопка')}
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <label className="block md:col-span-2"><span className="label">Посилання</span><input name="href" defaultValue={b?.href ?? '/catalog'} className="field" placeholder="/catalog/rackets" /></label>
        <label className="block"><span className="label">Тема</span><select name="theme" defaultValue={b?.theme ?? 'court'} className="field">{Object.entries(themes).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className="block"><span className="label">Порядок</span><input name="order" defaultValue={b?.order ?? 10} inputMode="numeric" className="field" /></label>
        <label className="block"><span className="label">Показувати до</span><input name="until" type="date" defaultValue={b?.until} className="field" /></label>
        <label className="flex items-center gap-3 self-end rounded-[0.6rem] border border-line px-4 py-3 font-semibold has-[:checked]:border-court has-[:checked]:bg-court-50"><input type="checkbox" name="active" defaultChecked={b ? b.active : true} className="size-5 accent-court" />Активний</label>
      </div>
      <div><span className="label">Зображення</span><ImagePick name="image" images={images} defaultValue={b?.image} bg={themeBg[b?.theme ?? 'court']} /></div>
      <Submit className="btn btn-primary">{b ? 'Зберегти банер' : 'Додати банер'}</Submit>
    </ActionForm>
  );
}

export default async function Banners() {
  const u = await requireStaff(can.content);
  if (!u) return <NoAccess />;
  const images = mediaLibrary();
  const today = new Date().toISOString().slice(0, 10);
  const list = [...db().banners].sort((a, b) => a.order - b.order);
  return (
    <div className="space-y-6">
      <PageHead title="Банери" lead="Слайдер на головній і блоки на сторінці «Акції». Банер зникає сам після дати «Показувати до»." />
      <ul className="space-y-3">
        {list.map((b) => {
          const expired = !!b.until && b.until < today;
          return (
            <li key={b.id}>
              <details className="group rounded-[1rem] bg-white">
                <summary className="flex cursor-pointer list-none items-center gap-4 p-4 [&::-webkit-details-marker]:hidden">
                  <span className="size-12 flex-none rounded-[0.6rem]" style={{ background: themeBg[b.theme] }} aria-hidden />
                  <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{b.title.uk}</span><span className="text-[0.92rem] text-ink-soft">{b.href} · порядок {b.order}{b.until ? ` · до ${b.until}` : ''}</span></span>
                  <Pill status={b.active && !expired ? 'approved' : 'skipped'}>{expired ? 'завершився' : b.active ? 'показується' : 'вимкнений'}</Pill>
                  <span className="text-[0.95rem] font-semibold text-court group-open:hidden">Редагувати</span>
                </summary>
                <div className="border-t border-line p-5">
                  <BannerForm b={b} images={images} />
                  <ActionForm action={deleteBanner} confirm="Видалити банер?" className="mt-4 border-t border-line pt-4">
                    <input type="hidden" name="id" value={b.id} />
                    <Submit className="btn btn-outline btn-sm">Видалити банер</Submit>
                  </ActionForm>
                </div>
              </details>
            </li>
          );
        })}
      </ul>
      <section className="rounded-[1rem] bg-white p-5 sm:p-6">
        <h2 className="mb-4 text-[1.2rem] font-bold">Новий банер</h2>
        <BannerForm images={images} />
      </section>
    </div>
  );
}
