'use client';
import { useDeferredValue, useEffect, useState } from 'react';
import { useI18n } from '../providers/I18n';
import { FaqList } from './Faq';
import { Icon } from '../ui/Icon';
import { CONTACTS, telegramWith } from '@/lib/contacts';
import type { FaqItem } from '@/lib/content/faq';

type Group = { id: string; title: string; items: FaqItem[] };

/** All FAQ groups with an instant filter and a sticky topic rail. Content is server-rendered; the filter is a progressive enhancement. */
export function FaqExplorer({ groups }: { groups: Group[] }) {
  const { locale } = useI18n();
  const uk = locale === 'uk';
  const [q, setQ] = useState('');
  const dq = useDeferredValue(q.trim().toLowerCase());
  const [active, setActive] = useState(groups[0]?.id);

  const shown = groups
    .map((g) => ({ ...g, items: dq ? g.items.filter((f) => `${f.q[locale]} ${f.a[locale]}`.toLowerCase().includes(dq)) : g.items }))
    .filter((g) => g.items.length);
  const total = shown.reduce((n, g) => n + g.items.length, 0);

  useEffect(() => {
    if (dq) return;
    const els = groups.map((g) => document.getElementById(g.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver((es) => {
      const vis = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (vis) setActive(vis.target.id);
    }, { rootMargin: '-30% 0px -60% 0px' });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [groups, dq]);

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
      <aside className="lg:col-span-4 xl:col-span-3">
        <div className="space-y-6 lg:sticky lg:top-28">
          <label className="relative block">
            <span className="sr-only">{uk ? 'Пошук відповіді' : 'Search answers'}</span>
            <Icon name="search" size={20} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-soft" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={uk ? 'Наприклад, «повернення»' : 'E.g. “return”'} className="field pl-12" />
          </label>
          {dq ? (
            <p className="text-[1rem]" aria-live="polite">{uk ? `Знайдено: ${total}` : `Found: ${total}`}</p>
          ) : (
            <nav aria-label={uk ? 'Теми' : 'Topics'} className="scrollbar-none -mx-4 overflow-x-auto px-4 lg:mx-0 lg:overflow-visible lg:px-0">
              <ul className="flex gap-2 lg:flex-col lg:gap-0.5">
                {groups.map((g) => (
                  <li key={g.id} className="flex-none">
                    <a href={`#${g.id}`} className={`flex min-h-11 items-center justify-between gap-3 rounded-[0.6rem] px-4 font-semibold whitespace-nowrap transition-colors lg:whitespace-normal ${active === g.id ? 'bg-graphite text-milk' : 'bg-white hover:bg-milk-200 lg:bg-transparent'}`} aria-current={active === g.id ? 'true' : undefined}>
                      {g.title}<span className="tabular text-[0.9rem] opacity-60">{g.items.length}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </aside>
      <div className="lg:col-span-8 xl:col-span-9">
        {shown.length ? (
          <div className="space-y-14">
            {shown.map((g) => (
              <section key={g.id} id={g.id} className="scroll-mt-28" aria-labelledby={`${g.id}-t`}>
                <h2 id={`${g.id}-t`} className="text-h2">{g.title}</h2>
                <div className="mt-5"><FaqList items={g.items} locale={locale} ld={false} /></div>
              </section>
            ))}
          </div>
        ) : (
          <div className="rounded-[1rem] bg-white p-8 sm:p-10">
            <p className="text-h3">{uk ? 'Такої відповіді в нас ще немає' : 'We don’t have that answer yet'}</p>
            <p className="mt-2 text-[1.08rem] text-graphite/80">{uk ? 'Напишіть питання в Telegram — відповімо протягом робочого дня й додамо сюди.' : 'Send your question on Telegram — we’ll reply within a working day and add it here.'}</p>
            <a href={telegramWith(q)} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-6"><Icon name="telegram" size={18} /> {uk ? 'Запитати в Telegram' : 'Ask on Telegram'}</a>
            <p className="mt-4 text-[1rem]">{uk ? 'або зателефонуйте' : 'or call'} <a className="link-u font-semibold" href={CONTACTS.phoneHref}>{CONTACTS.phone}</a></p>
          </div>
        )}
      </div>
    </div>
  );
}
