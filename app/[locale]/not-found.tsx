'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LLink, useI18n } from '@/components/providers/I18n';
import { Icon } from '@/components/ui/Icon';
import { CONTACTS } from '@/lib/contacts';

/** “Out!” — the ball lands past the baseline. Rendered inside the locale layout, so header, search and Telegram stay available. */
export default function NotFound() {
  const { d, href, locale } = useI18n();
  const router = useRouter();
  const [q, setQ] = useState('');
  const uk = locale === 'uk';
  const links = [
    { to: '/catalog/rackets', t: uk ? 'Ракетки' : 'Rackets' },
    { to: '/stringing', t: uk ? 'Перетяжка' : 'Stringing' },
    { to: '/racket-finder', t: d.nav.finder },
    { to: '/promotions', t: d.nav.promotions },
  ];
  return (
    <section className="relative overflow-hidden bg-court text-milk">
      <title>{`${uk ? 'Сторінку не знайдено' : 'Page not found'} — TOPSPIN`}</title>
      <span className="strings-bg absolute inset-0 opacity-40" aria-hidden />
      <div className="container-x relative grid min-h-[calc(100svh-10rem)] grid-cols-1 items-center gap-10 py-16 lg:grid-cols-12 lg:py-24">
        <div className="lg:col-span-6">
          <p className="eyebrow text-ball">404</p>
          <h1 className="mt-4 font-display text-[clamp(5rem,3rem+10vw,12rem)] leading-[0.85] font-bold tracking-[-0.06em]">{d.notFound.title}</h1>
          <p className="mt-6 max-w-md text-[1.25rem] leading-relaxed text-milk/85">{d.notFound.text}</p>
          <form
            role="search"
            className="mt-8 flex max-w-md gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (q.trim()) router.push(href(`/search?q=${encodeURIComponent(q.trim())}`));
            }}
          >
            <label className="relative flex-1">
              <span className="sr-only">{uk ? 'Пошук по сайту' : 'Search the site'}</span>
              <Icon name="search" size={20} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-soft" />
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={uk ? 'Що шукали?' : 'What were you looking for?'} className="field pl-12" />
            </label>
            <button type="submit" className="btn btn-primary">{uk ? 'Знайти' : 'Search'}</button>
          </form>
          <div className="mt-8 flex flex-wrap gap-3">
            <LLink href="/" className="btn btn-white">{d.notFound.cta}</LLink>
            <LLink href="/catalog" className="btn btn-ghost-light">{d.notFound.cta2}</LLink>
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-[1.05rem]">
            {links.map((l) => <li key={l.to}><LLink href={l.to} className="link-u font-semibold">{l.t}</LLink></li>)}
            <li><a href={CONTACTS.telegram} target="_blank" rel="noopener noreferrer" className="link-u font-semibold">Telegram</a></li>
          </ul>
        </div>
        <div className="lg:col-span-6" aria-hidden>
          <svg viewBox="0 0 400 300" className="mx-auto w-full max-w-[34rem]">
            <g fill="none" stroke="rgba(245,243,236,.85)" strokeWidth="3">
              <path d="M40 40 H300 V260 H40 Z" />
              <path d="M40 80 H300 M40 220 H300 M180 80 V220 M40 150 H180 M300 145 V155" />
            </g>
            <path d="M40 28 V272" stroke="var(--color-milk)" strokeWidth="5" strokeLinecap="round" />
            <path className="out-arc" d="M14 200 Q200 -40 352 168" fill="none" stroke="var(--color-ball)" strokeWidth="2.5" strokeDasharray="6 9" />
            <g className="out-ball">
              <circle cx="352" cy="168" r="16" fill="var(--color-ball)" />
              <path d="M340 158 q8 10 0 20 M364 158 q-8 10 0 20" stroke="var(--color-court)" strokeWidth="2.6" fill="none" strokeLinecap="round" />
            </g>
            <ellipse cx="352" cy="190" rx="18" ry="4" fill="rgba(0,0,0,.25)" className="out-shadow" />
            <text x="318" y="230" fill="var(--color-ball)" fontSize="22" fontWeight="700" fontFamily="var(--font-inter-tight)" className="out-call">OUT</text>
          </svg>
        </div>
      </div>
    </section>
  );
}
