'use client';
import { useState } from 'react';
import { useI18n } from '../providers/I18n';
import { kgToLb } from '@/lib/pricing';

const anim = (path: string) => ({ d: `path("${path}")`, transition: 'd .6s var(--ease-out-expo)' }) as React.CSSProperties;

/** Interactive tension explainer: drag the tension, see the feel. */
export function TensionGuide() {
  const { d, locale } = useI18n();
  const [kg, setKg] = useState(23);
  const zone = kg < 22 ? 0 : kg <= 24 ? 1 : 2;
  const pct = ((kg - 18) / 12) * 100;
  // string bed deflection visual: lower tension = deeper "trampoline"
  const sag = 26 - (kg - 18) * 1.7;
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-5">
        <div className="relative mx-auto aspect-square max-w-[26rem] rounded-full bg-court-800 p-[9%]" aria-hidden>
          <svg viewBox="0 0 200 200" className="size-full">
            <defs>
              <clipPath id="tg-head"><ellipse cx="100" cy="100" rx="78" ry="92" /></clipPath>
            </defs>
            <ellipse cx="100" cy="100" rx="84" ry="98" fill="none" stroke="var(--color-ball)" strokeWidth="9" />
            <g clipPath="url(#tg-head)" stroke="rgba(245,243,236,.85)" strokeWidth="1.3" fill="none">
              {Array.from({ length: 14 }, (_, i) => {
                const x = 22 + i * 12;
                return <path key={`m${i}`} d={`M${x} 4 L ${x} 196`} />;
              })}
              {Array.from({ length: 16 }, (_, i) => {
                const y = 12 + i * 12;
                const c = 100 + (sag * (1 - Math.abs(y - 100) / 100)) * 0.9;
                const path = `M2 ${y} Q 100 ${(y + (c - 100) * 0.35).toFixed(2)} 198 ${y}`;
                return <path key={`c${i}`} d={path} style={anim(path)} />;
              })}
            </g>
            <g style={{ transform: `translateY(${(sag * 0.6).toFixed(2)}px)`, transition: 'transform .6s var(--ease-out-expo)' }}>
              <circle cx="100" cy="100" r="15" fill="var(--color-ball)" />
              <path d="M88 96 q12 8 24 0" stroke="#9fb52a" strokeWidth="2" fill="none" />
            </g>
          </svg>
        </div>
      </div>
      <div className="lg:col-span-7">
        <label htmlFor="tg-range" className="flex items-end justify-between gap-4">
          <span className="text-[1.05rem] font-semibold text-milk/85">{d.stringing.form.tension}</span>
          <span className="font-display text-[3.4rem] leading-none font-bold tracking-tight text-ball tabular sm:text-[4.2rem]">
            {kg}<span className="ml-1 text-[1.4rem] text-milk/80">{d.product.kg}</span>
            <span className="ml-3 text-[1.2rem] font-semibold text-milk/70">≈ {kgToLb(kg)} lb</span>
          </span>
        </label>
        <input
          id="tg-range"
          type="range"
          min={18}
          max={30}
          step={0.5}
          value={kg}
          onChange={(e) => setKg(Number(e.target.value))}
          className="range-single range-dark mt-5"
          style={{ ['--p' as string]: `${pct}%` }}
          aria-valuetext={`${kg} ${d.product.kg}`}
        />
        <div className="relative mt-2 h-5 text-[0.9rem] font-semibold text-milk/70 tabular" aria-hidden>
          {[18, 22, 24, 30].map((v) => (
            <span key={v} className="absolute -translate-x-1/2 first:translate-x-0 last:-translate-x-full" style={{ left: `${((v - 18) / 12) * 100}%` }}>{v}{v === 30 ? ` ${d.product.kg}` : ''}</span>
          ))}
        </div>
        <ol className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {d.stringing.guide.map((g, i) => (
            <li key={g.t}>
              <button
                type="button"
                onClick={() => setKg([21, 23, 25][i])}
                aria-pressed={zone === i}
                className={`h-full w-full rounded-[0.9rem] border p-4 text-left transition-all duration-500 ease-[var(--ease-out-expo)] ${zone === i ? 'border-ball bg-ball text-graphite' : 'border-white/15 bg-white/5 text-milk hover:border-white/40'}`}
              >
                <span className="block font-display text-[1.3rem] font-bold tracking-tight">{g.t}</span>
                <span className={`mt-1.5 block text-[0.95rem] leading-snug ${zone === i ? 'text-graphite/85' : 'text-milk/80'}`}>{g.d}</span>
              </button>
            </li>
          ))}
        </ol>
        <p className="mt-5 text-[0.95rem] text-milk/70">{locale === 'uk' ? 'Не впевнені? Оберіть «Порадьте мені натяг» при записі — стрингер підбере під вашу струну й гру.' : 'Not sure? Choose “Advise me on tension” when booking — the stringer will match it to your string and game.'}</p>
      </div>
    </div>
  );
}
