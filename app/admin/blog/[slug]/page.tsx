import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/server/db';
import { can, requireStaff } from '@/lib/server/auth';
import { mediaLibrary } from '@/lib/server/media';
import { postTags, type Block } from '@/lib/data/posts';
import { deletePost, savePost } from '../../actions';
import { ActionForm, Submit } from '@/components/admin/forms';
import { ImagePick } from '@/components/admin/ImagePick';
import { Card, NoAccess, PageHead } from '@/components/admin/ui';

export const metadata = { title: 'Стаття' };

const toText = (blocks: Block[], l: 'uk' | 'en') =>
  blocks.map((b) => (b.t === 'ul' ? b[l].map((x) => `- ${x}`).join('\n') : b.t === 'h2' ? `## ${b[l]}` : b.t === 'quote' ? `> ${b[l]}` : b[l])).join('\n\n');

export default async function PostEdit({ params }: { params: Promise<{ slug: string }> }) {
  const u = await requireStaff(can.content);
  if (!u) return <NoAccess />;
  const { slug } = await params;
  const isNew = slug === 'new';
  const p = isNew ? undefined : db().posts.find((x) => x.slug === slug);
  if (!isNew && !p) notFound();
  const images = mediaLibrary();
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-6">
      <Link href="/admin/blog" className="link-u font-semibold">← Усі статті</Link>
      <PageHead title={p ? p.title.uk : 'Нова стаття'} actions={p?.published ? <Link href={`/blog/${p.slug}`} target="_blank" className="btn btn-outline btn-sm">Відкрити на сайті ↗</Link> : undefined} />
      <ActionForm action={savePost} className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <input type="hidden" name="original" value={p?.slug ?? ''} />
        <div className="space-y-4 xl:col-span-2">
          <Card title="Заголовок і анонс">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <label className="block"><span className="label">Заголовок (UA)</span><input name="title_uk" defaultValue={p?.title.uk} required className="field" /></label>
              <label className="block"><span className="label">Title (EN)</span><input name="title_en" defaultValue={p?.title.en} className="field" /></label>
              <label className="block"><span className="label">Анонс (UA)</span><textarea name="excerpt_uk" defaultValue={p?.excerpt.uk} rows={2} required className="field" /></label>
              <label className="block"><span className="label">Excerpt (EN)</span><textarea name="excerpt_en" defaultValue={p?.excerpt.en} rows={2} className="field" /></label>
            </div>
          </Card>
          <Card title="Текст">
            <p className="mb-4 rounded-[0.6rem] bg-milk px-4 py-3 text-[0.98rem]">Блоки розділяйте порожнім рядком. <code className="font-semibold">## </code>підзаголовок, <code className="font-semibold">&gt; </code>цитата тренера, <code className="font-semibold">- </code>пункт списку. Англійська версія — ті самі блоки в тому самому порядку (або залиште порожньою).</p>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <label className="block"><span className="label">Текст (UA)</span><textarea name="body_uk" defaultValue={p ? toText(p.body, 'uk') : ''} rows={22} required className="field font-mono text-[0.95rem] leading-relaxed" /></label>
              <label className="block"><span className="label">Text (EN)</span><textarea name="body_en" defaultValue={p ? toText(p.body, 'en') : ''} rows={22} className="field font-mono text-[0.95rem] leading-relaxed" /></label>
            </div>
          </Card>
        </div>
        <div className="space-y-4">
          <Card title="Публікація">
            <div className="space-y-4">
              <label className="block"><span className="label">Адреса</span><span className="flex items-center gap-1"><span className="text-ink-soft">/blog/</span><input name="slug" defaultValue={p?.slug} required pattern="[a-z0-9]+(-[a-z0-9]+)*" className="field" placeholder="yak-obraty-raketku" /></span></label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block"><span className="label">Тема</span><select name="tag" defaultValue={p?.tag ?? 'tips'} className="field">{Object.entries(postTags).map(([k, v]) => <option key={k} value={k}>{v.uk}</option>)}</select></label>
                <label className="block"><span className="label">Автор</span><select name="author" defaultValue={p?.author ?? 'maksym'} className="field"><option value="maksym">Максим</option><option value="olena">Олена</option></select></label>
              </div>
              <label className="block"><span className="label">Дата</span><input type="date" name="date" defaultValue={p?.date ?? today} className="field" /></label>
              <label className="flex items-center gap-3 rounded-[0.6rem] border border-line px-4 py-3 font-semibold has-[:checked]:border-court has-[:checked]:bg-court-50"><input type="checkbox" name="published" defaultChecked={p?.published ?? false} className="size-5 accent-court" />Опублікувати</label>
              <Submit className="btn btn-primary btn-block btn-lg">Зберегти</Submit>
            </div>
          </Card>
          <Card title="Обкладинка">
            <ImagePick name="cover" images={images} defaultValue={p?.cover} bg={p?.coverBg} />
            <label className="mt-4 block"><span className="label">Колір фону</span><input type="color" name="coverBg" defaultValue={p?.coverBg ?? '#1e4d3a'} className="h-11 w-full cursor-pointer rounded-[0.6rem] border border-line bg-white p-1" /></label>
          </Card>
          <Card title="Товари у статті">
            <label className="block"><span className="label">Адреси товарів через кому</span><textarea name="products" defaultValue={p?.products?.join(', ')} rows={3} className="field font-mono text-[0.9rem]" placeholder="babolat-pure-drive-2025, wilson-nxt-16" /></label>
          </Card>
        </div>
      </ActionForm>
      {p && (
        <ActionForm action={deletePost} confirm="Видалити статтю назавжди?">
          <input type="hidden" name="slug" value={p.slug} />
          <Submit className="btn btn-outline btn-sm">Видалити статтю</Submit>
        </ActionForm>
      )}
    </div>
  );
}
