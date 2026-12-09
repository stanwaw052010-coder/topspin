import type { ReactNode } from 'react';
import { Breadcrumbs } from '../ui/Breadcrumbs';

/** Shared hero for content pages: court-green or milk, oversized headline, optional aside. */
export function PageHero({ crumbs, eyebrow, title, lead, tone = 'court', aside, children }: { crumbs: { name: string; url: string }[]; eyebrow?: string; title: string; lead?: ReactNode; tone?: 'court' | 'milk' | 'graphite'; aside?: ReactNode; children?: ReactNode }) {
  const dark = tone !== 'milk';
  return (
    <section className={`relative overflow-hidden ${tone === 'court' ? 'bg-court text-milk' : tone === 'graphite' ? 'bg-graphite text-milk' : 'bg-milk text-graphite'}`}>
      {tone === 'court' && <span className="strings-bg absolute inset-0 opacity-50" aria-hidden />}
      <div className="container-x relative pt-6 pb-14 lg:pt-8 lg:pb-20">
        <Breadcrumbs items={crumbs} tone={dark ? 'dark' : 'light'} />
        <div className={`mt-10 grid grid-cols-1 gap-10 lg:mt-14 ${aside ? 'lg:grid-cols-12 lg:items-end' : ''}`}>
          <div className={aside ? 'lg:col-span-7' : 'max-w-4xl'}>
            {eyebrow && <p className={`eyebrow ${dark ? 'text-ball' : ''}`}>{eyebrow}</p>}
            <h1 className="mt-4 text-display" data-reveal-lines>{title}</h1>
            {lead && <div className={`mt-6 max-w-2xl text-[1.2rem] leading-relaxed ${dark ? 'text-milk/85' : 'text-graphite/80'}`}>{lead}</div>}
            {children}
          </div>
          {aside && <div className="lg:col-span-5">{aside}</div>}
        </div>
      </div>
    </section>
  );
}
