import Link from 'next/link';
import type { ReactNode } from 'react';
import { Icon } from './Icon';

/** Eyebrow + masked headline reveal + optional link */
export function SectionHead({ eyebrow, title, lead, link, align = 'split', id, tone = 'light', className = '' }: { eyebrow?: string; title: string | string[]; lead?: ReactNode; link?: { href: string; label: string }; align?: 'split' | 'left' | 'center'; id?: string; tone?: 'light' | 'dark'; className?: string }) {
  const lines = Array.isArray(title) ? title : [title];
  return (
    <div className={`flex flex-col gap-5 ${align === 'split' ? 'md:flex-row md:items-end md:justify-between' : ''} ${align === 'center' ? 'items-center text-center' : ''} ${className}`}>
      <div className={align === 'center' ? 'max-w-3xl' : 'max-w-3xl'}>
        {eyebrow && (
          <p data-reveal className={`eyebrow flex items-center gap-3 ${tone === 'dark' ? 'text-ball' : 'text-court-600'} ${align === 'center' ? 'justify-center' : ''}`}>
            <span className={`h-px w-6 ${tone === 'dark' ? 'bg-ball' : 'bg-court-600'}`} aria-hidden />
            {eyebrow}
          </p>
        )}
        <h2 id={id} data-reveal-lines className="mt-3 text-h2 tracking-[-0.04em]">
          {lines.map((l, i) => (
            <span key={i} className="mask-line">
              <span style={{ ['--i' as string]: i }}>{l}</span>
            </span>
          ))}
        </h2>
        {lead && (
          <p data-reveal style={{ ['--d' as string]: 120 }} className={`mt-4 max-w-[38rem] text-[1.05rem] leading-relaxed sm:text-[1.12rem] ${tone === 'dark' ? 'text-milk/80' : 'text-ink-soft'}`}>
            {lead}
          </p>
        )}
      </div>
      {link && (
        <Link data-reveal href={link.href} className={`group inline-flex flex-none items-center gap-2 text-[1rem] font-semibold ${tone === 'dark' ? 'text-milk' : 'text-graphite'}`}>
          <span className="link-u">{link.label}</span>
          <span className={`grid size-9 place-items-center rounded-full transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-1 ${tone === 'dark' ? 'bg-ball text-graphite' : 'bg-graphite text-milk'}`}>
            <Icon name="arrowRight" size={18} />
          </span>
        </Link>
      )}
    </div>
  );
}
