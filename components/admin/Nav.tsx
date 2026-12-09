'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Icon, type IconName } from '../ui/Icon';

export type NavItem = { href: string; label: string; icon: IconName; badge?: number; group: string };

export function AdminNav({ items, footer }: { items: NavItem[]; footer: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const groups = [...new Set(items.map((i) => i.group))];
  const active = (h: string) => (h === '/admin' ? path === '/admin' : path === h || path.startsWith(h + '/'));
  return (
    <>
      <button type="button" className="fixed top-3 right-3 z-50 grid size-11 place-items-center rounded-full bg-graphite text-milk lg:hidden" aria-expanded={open} aria-controls="admin-nav" onClick={() => setOpen((o) => !o)}>
        <Icon name={open ? 'close' : 'menu'} size={22} /><span className="sr-only">Меню</span>
      </button>
      <aside id="admin-nav" className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-graphite text-milk transition-transform duration-300 lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="px-5 pt-5 pb-3"><Link href="/admin" className="font-display text-[1.5rem] font-bold tracking-[-0.03em]" onClick={() => setOpen(false)}>TOPSPIN <span className="text-ball">admin</span></Link></div>
        <nav className="flex-1 overflow-y-auto px-3 pb-4" aria-label="Адмін-панель">
          {groups.map((g) => (
            <div key={g} className="mt-3 first:mt-0">
              <p className="px-3 pb-1.5 text-[0.8rem] font-semibold tracking-[0.12em] text-milk/55 uppercase">{g}</p>
              <ul className="space-y-0.5">
                {items.filter((i) => i.group === g).map((i) => (
                  <li key={i.href}>
                    <Link href={i.href} onClick={() => setOpen(false)} aria-current={active(i.href) ? 'page' : undefined} className={`flex items-center gap-3 rounded-[0.6rem] px-3 py-2 font-semibold transition-colors ${active(i.href) ? 'bg-ball text-graphite' : 'text-milk/85 hover:bg-white/8 hover:text-milk'}`}>
                      <Icon name={i.icon} size={20} />
                      <span className="flex-1">{i.label}</span>
                      {!!i.badge && <span className={`min-w-6 rounded-full px-1.5 text-center text-[0.8rem] tabular ${active(i.href) ? 'bg-graphite text-ball' : 'bg-ball text-graphite'}`}>{i.badge}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="border-t border-white/10 p-3">{footer}</div>
      </aside>
      {open && <button type="button" aria-label="Закрити меню" className="fixed inset-0 z-30 bg-graphite/50 lg:hidden" onClick={() => setOpen(false)} />}
    </>
  );
}
