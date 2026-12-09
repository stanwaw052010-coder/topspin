'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import { LLink, useI18n } from '../providers/I18n';
import { Icon } from '../ui/Icon';
import type { Banner } from '@/lib/data/banners';

const themes: Record<Banner['theme'], { bg: string; fg: string; kicker: string; btn: string; dark: boolean }> = {
  court: { bg: 'bg-court', fg: 'text-milk', kicker: 'text-ball', btn: 'btn-primary', dark: true },
  clay: { bg: 'bg-clay-700', fg: 'text-white', kicker: 'text-milk', btn: 'btn-white', dark: true },
  graphite: { bg: 'bg-graphite', fg: 'text-milk', kicker: 'text-ball', btn: 'btn-primary', dark: true },
  ball: { bg: 'bg-ball', fg: 'text-graphite', kicker: 'text-court', btn: 'btn-dark', dark: false },
};
const DURATION = 6500;

export function PromoSlider({ banners }: { banners: Banner[] }) {
  const { d, locale } = useI18n();
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const n = banners.length;
  const go = useCallback((to: number, direction?: number) => {
    setDir(direction ?? (to > i ? 1 : -1));
    setI(((to % n) + n) % n);
  }, [i, n]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches), []);
  useEffect(() => {
    if (paused || reduced || n < 2) return;
    timer.current = setTimeout(() => go(i + 1, 1), DURATION);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [i, paused, reduced, n, go]);

  if (!n) return null;
  const b = banners[i];
  const t = themes[b.theme];

  return (
    <section
      className="container-x"
      aria-roledescription="carousel"
      aria-label={d.home.campaignsTitle}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className={`relative overflow-hidden rounded-[1rem] transition-colors duration-700 ${t.bg} ${t.fg} ${t.dark ? 'on-dark' : ''}`}>
        <div className="strings-bg pointer-events-none absolute inset-0 opacity-50" aria-hidden />
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.div
            key={b.id}
            custom={dir}
            initial={{ opacity: 0, x: dir * 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir * -60 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            drag={n > 1 ? 'x' : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.18}
            onDragEnd={(_, info) => {
              if (info.offset.x < -60) go(i + 1, 1);
              else if (info.offset.x > 60) go(i - 1, -1);
            }}
            className="relative grid grid-cols-1 min-h-[30rem] touch-pan-y items-center gap-4 p-6 sm:p-10 md:min-h-[26rem] md:grid-cols-2 lg:min-h-[30rem] lg:p-14"
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${n}`}
          >
            <div className="relative z-10 max-w-xl">
              <p className={`eyebrow ${t.kicker}`}>{b.kicker[locale]}</p>
              <h2 className="mt-3 text-[2.3rem] leading-[0.98] font-bold tracking-[-0.04em] sm:text-[3.4rem] lg:text-[4.2rem]">{b.title[locale]}</h2>
              <p className="mt-4 max-w-md text-[1.05rem] opacity-85 sm:text-[1.15rem]">{b.text[locale]}</p>
              <LLink href={b.href} className={`btn btn-lg mt-7 ${t.btn}`} draggable={false}>
                <span className="roll" data-label={b.cta[locale]}><span>{b.cta[locale]}</span></span>
                <Icon name="arrowRight" size={20} className="btn-icon" />
              </LLink>
            </div>
            <div className="pointer-events-none relative h-56 sm:h-72 md:h-full" aria-hidden>
              <motion.div className="absolute inset-[-6%]" initial={{ scale: 0.92, rotate: dir * 6 }} animate={{ scale: 1, rotate: 0 }} transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}>
                <Image src={b.image} alt="" fill sizes="(min-width:768px) 45vw, 90vw" className="object-contain drop-shadow-[0_30px_40px_rgba(0,0,0,.25)]" draggable={false} />
              </motion.div>
            </div>
          </motion.div>
        </AnimatePresence>

        {n > 1 && (
          <div className="absolute inset-x-6 bottom-5 z-20 flex items-center gap-4 sm:inset-x-10 lg:inset-x-14 lg:bottom-8">
            <div className="flex flex-1 gap-2">
              {banners.map((bn, k) => (
                <button key={bn.id} type="button" onClick={() => go(k)} className="group relative h-6 flex-1" aria-label={`${k + 1}: ${bn.title[locale]}`} aria-current={k === i}>
                  <span className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 overflow-hidden rounded-full bg-current/25">
                    <span
                      className="block h-full origin-left rounded-full bg-current"
                      style={{
                        transform: k < i ? 'scaleX(1)' : k > i ? 'scaleX(0)' : undefined,
                        animationName: k === i && !reduced ? 'slide-progress' : undefined,
                        animationDuration: `${DURATION}ms`,
                        animationTimingFunction: 'linear',
                        animationFillMode: 'forwards',
                        animationPlayState: paused ? 'paused' : 'running',
                      }}
                    />
                  </span>
                </button>
              ))}
            </div>
            <div className="flex gap-1.5">
              <button type="button" className="icon-btn size-11 ring-1 ring-current/30 hover:bg-current/10" aria-label={d.common.back} onClick={() => go(i - 1, -1)}>
                <Icon name="arrowLeft" size={20} />
              </button>
              <button type="button" className="icon-btn size-11 ring-1 ring-current/30 hover:bg-current/10" aria-label={d.common.next} onClick={() => go(i + 1, 1)}>
                <Icon name="arrowRight" size={20} />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
