'use client';
import Image from 'next/image';
import { useState } from 'react';

/** Pick an image from the site’s library; value posted as a normal form field. */
export function ImagePick({ name, images, defaultValue, bg = '#f5f3ec' }: { name: string; images: string[]; defaultValue?: string; bg?: string }) {
  const [v, setV] = useState(defaultValue ?? images[0]);
  const [q, setQ] = useState('');
  const list = images.filter((i) => !q || i.includes(q.toLowerCase())).slice(0, 60);
  return (
    <div>
      <input type="hidden" name={name} value={v} />
      <div className="flex items-start gap-4">
        <span className="relative size-28 flex-none overflow-hidden rounded-[0.8rem]" style={{ background: bg }}>{v && <Image src={v} alt="" fill sizes="7rem" className="object-contain p-2" />}</span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-mono text-[0.88rem] text-ink-soft">{v}</p>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Пошук зображення: racket, ball, wilson…" className="field mt-2 h-10 min-h-0" aria-label="Пошук зображення" />
        </div>
      </div>
      <ul className="mt-3 grid max-h-56 grid-cols-6 gap-1.5 overflow-y-auto rounded-[0.7rem] bg-milk p-1.5 sm:grid-cols-8" role="listbox" aria-label="Зображення">
        {list.map((i) => (
          <li key={i}>
            <button type="button" role="option" aria-selected={i === v} onClick={() => setV(i)} className={`relative block aspect-square w-full overflow-hidden rounded-[0.5rem] bg-white ${i === v ? 'ring-2 ring-court' : 'hover:ring-2 hover:ring-line'}`} title={i}>
              <Image src={i} alt="" fill sizes="4rem" className="object-contain p-1" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
