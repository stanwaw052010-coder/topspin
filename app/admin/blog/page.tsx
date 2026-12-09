import Link from 'next/link';
import { db } from '@/lib/server/db';
import { can, requireStaff } from '@/lib/server/auth';
import { postTags } from '@/lib/data/posts';
import { getDict } from '@/lib/i18n';
import { NoAccess, PageHead, Pill } from '@/components/admin/ui';

export const metadata = { title: 'Блог' };

export default async function Blog() {
  const u = await requireStaff(can.content);
  if (!u) return <NoAccess />;
  const t = getDict('uk');
  const posts = [...db().posts].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <div className="space-y-6">
      <PageHead title="Блог" lead="Статті тренерів. Чернетки не видно на сайті й у пошуку." actions={<Link href="/admin/blog/new" className="btn btn-primary btn-sm">Нова стаття</Link>} />
      <ul className="divide-y divide-line overflow-hidden rounded-[1rem] bg-white">
        {posts.map((p) => (
          <li key={p.slug}>
            <Link href={`/admin/blog/${p.slug}`} className="flex flex-wrap items-center gap-4 px-5 py-4 hover:bg-milk/60">
              <span className="size-12 flex-none rounded-[0.6rem]" style={{ background: p.coverBg }} aria-hidden />
              <span className="min-w-0 flex-1"><span className="block font-semibold">{p.title.uk}</span><span className="text-[0.92rem] text-ink-soft">{new Date(p.date).toLocaleDateString('uk-UA')} · {t.coaches[p.author].name} · {postTags[p.tag].uk} · {p.readMin} хв</span></span>
              <Pill status={p.published ? 'approved' : 'skipped'}>{p.published ? 'опубліковано' : 'чернетка'}</Pill>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
