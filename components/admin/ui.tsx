import Link from 'next/link';
import type { ReactNode } from 'react';
import { Icon, type IconName } from '../ui/Icon';

export function PageHead({ title, lead, actions }: { title: string; lead?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
      <div>
        <h1 className="font-display text-[2.2rem] leading-none font-bold tracking-[-0.03em] sm:text-[2.8rem]">{title}</h1>
        {lead && <div className="mt-2 max-w-3xl text-[1.02rem] text-ink-soft">{lead}</div>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Card({ title, children, className = '', aside }: { title?: ReactNode; children: ReactNode; className?: string; aside?: ReactNode }) {
  return (
    <section className={`rounded-[1rem] bg-white p-5 sm:p-6 ${className}`}>
      {(title || aside) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          {title && <h2 className="text-[1.2rem] font-bold">{title}</h2>}
          {aside}
        </div>
      )}
      {children}
    </section>
  );
}

export function Stat({ label, value, hint, icon, href, tone = 'white' }: { label: string; value: ReactNode; hint?: ReactNode; icon: IconName; href?: string; tone?: 'white' | 'ball' | 'court' }) {
  const cls = tone === 'ball' ? 'bg-ball text-graphite' : tone === 'court' ? 'bg-court text-milk' : 'bg-white';
  const body = (
    <>
      <span className="flex items-center justify-between gap-2 text-[0.98rem] font-semibold opacity-80">{label}<Icon name={icon} size={20} /></span>
      <span className="mt-3 block font-display text-[2.3rem] leading-none font-bold tracking-[-0.03em] tabular">{value}</span>
      {hint && <span className="mt-2 block text-[0.95rem] opacity-75">{hint}</span>}
    </>
  );
  return href ? <Link href={href} className={`block rounded-[1rem] p-5 transition-transform hover:-translate-y-0.5 ${cls}`}>{body}</Link> : <div className={`rounded-[1rem] p-5 ${cls}`}>{body}</div>;
}

const tones: Record<string, string> = {
  new: 'bg-ball text-graphite',
  waiting: 'bg-ball text-graphite',
  pending: 'bg-ball text-graphite',
  confirmed: 'bg-court-100 text-court-800',
  received: 'bg-court-100 text-court-800',
  in_progress: 'bg-court-100 text-court-800',
  awaiting_payment: 'bg-clay-100 text-clay-700',
  paid: 'bg-court text-milk',
  stringing: 'bg-court-100 text-court-800',
  shipped: 'bg-court-100 text-court-800',
  ready: 'bg-court text-milk',
  completed: 'bg-milk-200 text-graphite',
  collected: 'bg-milk-200 text-graphite',
  done: 'bg-milk-200 text-graphite',
  notified: 'bg-milk-200 text-graphite',
  approved: 'bg-court text-milk',
  cancelled: 'bg-milk-300 text-ink-soft line-through',
  rejected: 'bg-milk-300 text-ink-soft',
  sent: 'bg-court-100 text-court-800',
  skipped: 'bg-milk-200 text-ink-soft',
  failed: 'bg-clay-100 text-clay-700',
};
export function Pill({ status, children }: { status: string; children: ReactNode }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[0.85rem] font-semibold whitespace-nowrap ${tones[status] ?? 'bg-milk-200'}`}>{children}</span>;
}

export function Empty({ text }: { text: string }) {
  return <p className="rounded-[0.8rem] border border-dashed border-line p-8 text-center text-[1.02rem] text-ink-soft">{text}</p>;
}

/** Server-side table filters as plain links (work without JS, shareable). */
export function Tabs({ items, active }: { items: { href: string; label: string; count?: number; key: string }[]; active: string }) {
  return (
    <nav className="scrollbar-none -mx-1 overflow-x-auto px-1" aria-label="Фільтр">
      <ul className="flex gap-1.5">
        {items.map((t) => (
          <li key={t.key} className="flex-none">
            <Link href={t.href} aria-current={t.key === active ? 'page' : undefined} className={`inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-[0.95rem] font-semibold ${t.key === active ? 'bg-graphite text-milk' : 'bg-white hover:bg-milk-200'}`}>
              {t.label}{t.count !== undefined && <span className="tabular opacity-60">{t.count}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export const fmtDate = (iso: string) => new Date(iso).toLocaleString('uk-UA', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Kyiv' });
export const uah = (n: number) => `${n.toLocaleString('uk-UA')} ₴`;

export function NoAccess() {
  return (
    <div className="mx-auto mt-20 max-w-md rounded-[1rem] bg-white p-8 text-center">
      <Icon name="shield" size={32} className="mx-auto text-court" />
      <h1 className="mt-4 text-[1.5rem] font-bold">Немає доступу</h1>
      <p className="mt-2 text-ink-soft">Цей розділ доступний іншій ролі. Зверніться до адміністратора, якщо він потрібен вам для роботи.</p>
      <Link href="/admin" className="btn btn-dark mt-6">До огляду</Link>
    </div>
  );
}
