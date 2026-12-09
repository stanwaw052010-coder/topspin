'use client';
import { useState } from 'react';
import { useI18n } from '../providers/I18n';

export function SeoText({ title, text }: { title: string; text: string }) {
  const { d } = useI18n();
  const [open, setOpen] = useState(false);
  if (!text) return null;
  return (
    <section className="mt-20 rounded-[1rem] bg-paper p-6 sm:p-10" aria-labelledby="seo-title">
      <h2 id="seo-title" className="text-h3">{title}</h2>
      <div className={`relative mt-4 max-w-4xl overflow-hidden text-ink-soft transition-[max-height] duration-700 ease-[var(--ease-out-expo)] ${open ? 'max-h-[60rem]' : 'max-h-[6.5rem]'}`}>
        <p className="leading-relaxed">{text}</p>
        {!open && <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-paper" />}
      </div>
      <button type="button" className="mt-3 font-semibold text-court underline underline-offset-4" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? d.catalog.seoLess : d.catalog.seoMore}
      </button>
    </section>
  );
}
