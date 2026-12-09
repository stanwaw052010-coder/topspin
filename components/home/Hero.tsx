import Image from 'next/image';
import Link from 'next/link';
import { getDict } from '@/lib/i18n';
import { href } from '@/lib/i18n/config';
import { Icon } from '../ui/Icon';
import type { Locale } from '@/lib/types';

export function Hero({ locale, nextSlot }: { locale: Locale; nextSlot?: string }) {
  const d = getDict(locale);
  const h = (p: string) => href(locale, p);
  const lines = d.home.heroTitle;
  return (
    <section className="on-dark relative isolate overflow-hidden bg-court text-milk" aria-labelledby="hero-title">
      {/* court plan */}
      <svg className="draw-now pointer-events-none absolute top-[-6%] right-[-22%] -z-10 h-[118%] w-auto text-milk/[0.11] sm:right-[-10%] lg:right-[-4%]" viewBox="0 0 400 860" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path className="draw-line" pathLength={1} style={{ ['--i' as string]: 0 }} d="M20 20h360v820H20z" />
        <path className="draw-line" pathLength={1} style={{ ['--i' as string]: 1 }} d="M65 20v820M335 20v820" />
        <path className="draw-line" pathLength={1} style={{ ['--i' as string]: 2 }} d="M65 230h270M65 630h270" />
        <path className="draw-line" pathLength={1} style={{ ['--i' as string]: 3 }} d="M200 230v400" />
        <path className="draw-line" pathLength={1} style={{ ['--i' as string]: 4 }} d="M0 430h400" strokeWidth="3.5" />
        <path className="draw-line" pathLength={1} style={{ ['--i' as string]: 5 }} d="M200 20v14M200 826v14" />
      </svg>
      <div className="grain pointer-events-none absolute inset-0 -z-10" aria-hidden />

      <div className="container-x grid grid-cols-1 min-h-[calc(100svh-6.25rem)] items-center gap-6 pt-10 pb-14 lg:min-h-[min(calc(100svh-7.5rem),58rem)] lg:grid-cols-12 lg:gap-4 lg:pt-12 lg:pb-16">
        <div className="relative z-10 lg:col-span-7">
          <p className="hero-in eyebrow flex items-center gap-3 text-milk/75" style={{ ['--d' as string]: 100 }}>
            <span className="h-px w-8 bg-ball" aria-hidden />
            {locale === 'uk' ? 'Київ · з 2019 · магазин і майстерня' : 'Kyiv · since 2019 · shop & workshop'}
          </p>
          <h1 id="hero-title" className="mt-6 text-[clamp(2.9rem,1.2rem+6.6vw,7.4rem)] leading-[0.9] font-bold tracking-[-0.045em]">
            {lines.map((line, i) => {
              const parts = line.split(d.home.heroAccent);
              return (
                <span key={i} className="mask-line hero-line">
                  <span style={{ ['--d' as string]: 180 + i * 110 }}>
                    {parts.length > 1 ? (
                      <>
                        {parts[0]}
                        <em className="accent-serif pr-[0.04em] text-ball not-italic [font-style:italic]">{d.home.heroAccent}</em>
                        {parts[1]}
                      </>
                    ) : (
                      line
                    )}
                  </span>
                </span>
              );
            })}
          </h1>
          <p className="hero-in mt-7 max-w-[36rem] text-[1.08rem] leading-relaxed text-milk/85 sm:text-[1.18rem]" style={{ ['--d' as string]: 620 }}>
            {d.home.heroLead}
          </p>
          <div className="hero-in mt-8 flex flex-col gap-3 sm:flex-row" style={{ ['--d' as string]: 760 }}>
            <Link href={h('/racket-finder')} className="btn btn-primary btn-lg">
              <span className="roll" data-label={d.home.heroCta}><span>{d.home.heroCta}</span></span>
              <Icon name="arrowRight" size={20} className="btn-icon" />
            </Link>
            <Link href={h('/stringing/book')} className="btn btn-ghost-light btn-lg">
              <Icon name="tension" size={20} />
              <span className="roll" data-label={d.home.heroCta2}><span>{d.home.heroCta2}</span></span>
            </Link>
          </div>
          {nextSlot && (
            <p className="hero-in mt-4 flex items-center gap-2 text-[0.92rem] text-milk/75" style={{ ['--d' as string]: 880 }}>
              <span className="relative flex size-2.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-ball opacity-60" />
                <span className="relative inline-flex size-2.5 rounded-full bg-ball" />
              </span>
              {d.stringing.nextSlot}: <b className="font-semibold text-milk">{nextSlot}</b>
            </p>
          )}
        </div>

        {/* racket + ball choreography */}
        <div className="relative -mx-4 aspect-square max-h-[64vh] sm:mx-auto sm:w-[80%] lg:col-span-5 lg:mx-0 lg:aspect-auto lg:h-full lg:max-h-none lg:w-auto" aria-hidden>
          <div className="parallax-y-slow absolute inset-0">
            <div className="hero-racket absolute inset-[-8%] lg:inset-[-14%_-26%_-6%_-18%]">
              <Image src="/img/art/hero-racket.webp" alt="" fill priority sizes="(min-width:1024px) 52vw, 100vw" className="object-contain drop-shadow-[0_40px_40px_rgba(0,0,0,.18)]" />
            </div>
          </div>
          <div className="absolute bottom-[14%] left-[56%] w-[19%] lg:bottom-[16%] lg:left-[60%] lg:w-[22%]">
            <span className="hero-ball-shadow absolute -bottom-[9%] left-[8%] block h-[16%] w-[84%] rounded-[50%] bg-black/35 blur-[6px]" />
            <span className="hero-dust absolute -bottom-[14%] left-[-30%] block h-[30%] w-[160%] rounded-[50%] border-2 border-ball/50" />
            <div className="hero-ball-path">
              <div className="hero-ball-arc">
                <div className="hero-ball-spin">
                  <Image src="/img/art/hero-ball.webp" alt="" width={400} height={400} priority className="h-auto w-full" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* stats */}
      <div className="border-t border-white/12">
        <dl className="container-x grid grid-cols-2 lg:grid-cols-4">
          {d.home.heroStats.map((s, i) => (
            <div key={s.l} className={`hero-in flex flex-col-reverse gap-1.5 py-5 lg:py-7 ${i % 2 ? 'pl-5 lg:pl-8' : ''} ${i > 0 ? 'lg:border-l lg:border-white/12 lg:pl-8' : ''} ${i === 1 || i === 3 ? 'border-l border-white/12' : ''} ${i > 1 ? 'border-t border-white/12 lg:border-t-0' : ''}`} style={{ ['--d' as string]: 1000 + i * 90 }}>
              <dt className="text-[0.92rem] text-milk/70">{s.l}</dt>
              <dd className="font-display text-[1.9rem] leading-none font-bold tracking-[-0.03em] text-milk sm:text-[2.4rem]">{s.v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
