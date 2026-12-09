import Link from 'next/link';
import { breadcrumbLd } from '@/lib/seo';
import { Icon } from './Icon';

export function Breadcrumbs({ items, tone = 'light' }: { items: { name: string; url: string }[]; tone?: 'light' | 'dark' }) {
  return (
    <>
      <nav aria-label="Breadcrumb" className={`text-[0.9rem] ${tone === 'dark' ? 'text-milk/70' : 'text-ink-soft'}`}>
        <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
          {items.map((it, i) => (
            <li key={it.url} className="flex items-center gap-1.5">
              {i > 0 && <Icon name="chevronRight" size={14} className="opacity-60" />}
              {i < items.length - 1 ? (
                <Link href={it.url} className={`hover:underline ${tone === 'dark' ? 'hover:text-milk' : 'hover:text-graphite'}`}>{it.name}</Link>
              ) : (
                <span aria-current="page" className={tone === 'dark' ? 'text-milk' : 'text-graphite'}>{it.name}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd(items)) }} />
    </>
  );
}
