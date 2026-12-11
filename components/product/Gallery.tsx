'use client';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import { useI18n } from '../providers/I18n';
import { Icon } from '../ui/Icon';
import { Sheet } from '../ui/Sheet';
import { fmt } from '@/lib/i18n';

export function Gallery({ images, alt, badges }: { images: string[]; alt: string; badges?: React.ReactNode }) {
  const { d } = useI18n();
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState(false);
  const track = useRef<HTMLDivElement>(null);

  // mobile: sync index with scroll-snap position
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => setI(Math.round(el.scrollLeft / el.clientWidth));
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  const go = (k: number) => {
    const n = (k + images.length) % images.length;
    setI(n);
    track.current?.scrollTo({ left: n * (track.current?.clientWidth ?? 0), behavior: 'smooth' });
  };

  return (
    <div className="lg:sticky lg:top-[8.5rem]">
      {/* mobile carousel */}
      <div className="relative -mx-4 sm:mx-0 lg:hidden">
        <div ref={track} className="scrollbar-none flex snap-x snap-mandatory overflow-x-auto bg-paper sm:rounded-[1rem]" aria-roledescription="carousel">
          {images.map((src, k) => (
            <button key={src} type="button" className="relative aspect-square w-full flex-none snap-center" onClick={() => { setI(k); setZoom(true); }} aria-label={`${d.product.zoom}: ${fmt(d.product.views, { i: k + 1, n: images.length })}`}>
              <Image src={src} alt={k === 0 ? alt : ''} fill priority={k === 0} sizes="(min-width: 1024px) 1px, 92vw" className="object-contain p-[8%]" />
            </button>
          ))}
        </div>
        <div className="pointer-events-none absolute top-4 left-4 flex flex-col items-start gap-1.5">{badges}</div>
        {images.length > 1 && (
          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5" aria-hidden>
            {images.map((src, k) => (
              <span key={src} className={`h-1.5 rounded-full transition-all duration-300 ${k === i ? 'w-6 bg-graphite' : 'w-1.5 bg-graphite/25'}`} />
            ))}
          </div>
        )}
      </div>

      {/* desktop */}
      <div className={`hidden gap-3 lg:grid ${images.length > 1 ? 'lg:grid-cols-[5.5rem_1fr]' : 'lg:grid-cols-1'}`}>
        {images.length > 1 && <ul className="flex flex-col gap-2">
          {images.map((src, k) => (
            <li key={src}>
              <button type="button" onClick={() => setI(k)} aria-label={fmt(d.product.views, { i: k + 1, n: images.length })} aria-current={k === i} className={`relative block aspect-square w-full overflow-hidden rounded-xl bg-paper transition ${k === i ? 'ring-2 ring-graphite' : 'opacity-70 hover:opacity-100'}`}>
                <Image src={src} alt="" fill sizes="88px" className="object-contain p-1.5" />
              </button>
            </li>
          ))}
        </ul>}
        <div className="group relative aspect-square overflow-hidden rounded-[1rem] bg-paper">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div key={images[i]} className="absolute inset-0" initial={{ opacity: 0, scale: 1.03 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
              <Image src={images[i]} alt={i === 0 ? alt : ''} fill priority={i === 0} sizes="(min-width:1536px) 46vw, 52vw" className="object-contain p-[7%]" />
            </motion.div>
          </AnimatePresence>
          <div className="pointer-events-none absolute top-5 left-5 flex flex-col items-start gap-1.5">{badges}</div>
          <button type="button" onClick={() => setZoom(true)} className="icon-btn absolute right-4 bottom-4 bg-milk/90 backdrop-blur hover:bg-milk" aria-label={d.product.zoom}>
            <Icon name="zoom" />
          </button>
          {images.length > 1 && (
            <>
              <button type="button" onClick={() => go(i - 1)} className="icon-btn absolute top-1/2 left-4 -translate-y-1/2 bg-milk/90 opacity-0 transition group-hover:opacity-100 focus-visible:opacity-100" aria-label={d.common.back}><Icon name="arrowLeft" /></button>
              <button type="button" onClick={() => go(i + 1)} className="icon-btn absolute top-1/2 right-4 -translate-y-1/2 bg-milk/90 opacity-0 transition group-hover:opacity-100 focus-visible:opacity-100" aria-label={d.common.next}><Icon name="arrowRight" /></button>
            </>
          )}
        </div>
      </div>

      <Sheet open={zoom} onClose={() => setZoom(false)} side="center" width="max-w-[min(64rem,96vw)]" title={alt}>
        <div className="px-4 pb-6 sm:px-7">
          <div className="relative aspect-square max-h-[72dvh] w-full overflow-hidden rounded-xl bg-paper">
            <Image src={images[i]} alt={alt} fill sizes="96vw" className="object-contain p-4" />
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex items-center justify-between">
              <button type="button" className="icon-btn hover:bg-milk-200" onClick={() => go(i - 1)} aria-label={d.common.back}><Icon name="arrowLeft" /></button>
              <span className="text-[0.95rem] font-semibold tabular">{i + 1} / {images.length}</span>
              <button type="button" className="icon-btn hover:bg-milk-200" onClick={() => go(i + 1)} aria-label={d.common.next}><Icon name="arrowRight" /></button>
            </div>
          )}
        </div>
      </Sheet>
    </div>
  );
}
