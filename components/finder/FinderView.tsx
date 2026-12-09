'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { LLink, useI18n } from '../providers/I18n';
import { Icon } from '../ui/Icon';
import { Breadcrumbs } from '../ui/Breadcrumbs';
import { useAddToCart } from '../product/useAddToCart';
import { answersFromLevel, finderOptions, questionsFor, recommend, type Answers, type FinderRacket, type QKey, type Reason, type Recommendation, type StringKey } from '@/lib/finder';
import { fmt, money } from '@/lib/i18n';
import { track } from '@/lib/client/analytics';
import { telegramWith } from '@/lib/contacts';
import { useUI } from '@/store/ui';
import { coachPrice } from '@/lib/pricing';

export interface FinderString { id: string; name: string; price: number; slug: string }
type Phase = 'intro' | 'quiz' | 'result';
const KEY = 'ts-finder';

export function FinderView({ items, strings, breadcrumbs }: { items: FinderRacket[]; strings: Record<StringKey, FinderString | null>; breadcrumbs: { name: string; url: string }[] }) {
  const { d } = useI18n();
  const [answers, setAnswers] = useState<Answers>({});
  const [phase, setPhase] = useState<Phase>('intro');
  const [idx, setIdx] = useState(0);
  const stage = useRef<HTMLDivElement>(null);

  const qs = questionsFor(answers);
  const q = qs[Math.min(idx, qs.length - 1)];

  const focusStage = () => requestAnimationFrame(() => {
    stage.current?.focus({ preventScroll: true });
    const top = (stage.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 120;
    if (Math.abs(window.scrollY - top) > 80) window.scrollTo({ top, behavior: 'smooth' });
  });

  const start = useCallback((pre: Answers = {}) => {
    setAnswers(pre);
    const list = questionsFor(pre);
    const next = list.findIndex((k) => !pre[k]);
    setIdx(next < 0 ? 0 : next);
    setPhase('quiz');
    track('finder_start', { preset: Object.keys(pre).length > 0 });
    focusStage();
  }, []);

  // ?level= preselect, or restore a finished quiz from this tab
  useEffect(() => {
    const level = new URLSearchParams(window.location.search).get('level');
    const pre = answersFromLevel(level);
    if (Object.keys(pre).length) return start(pre);
    try {
      const saved = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Answers | null;
      if (saved && questionsFor(saved).every((k) => saved[k])) {
        setAnswers(saved);
        setPhase('result');
      }
    } catch {
      /* ignore */
    }
  }, [start]);

  const choose = (value: string) => {
    let next: Answers = { ...answers, [q]: value };
    if (q === 'who' && answers.who && answers.who !== value) next = { who: value };
    setAnswers(next);
    const list = questionsFor(next);
    const pos = list.indexOf(q);
    if (pos + 1 < list.length) {
      setIdx(pos + 1);
    } else {
      setPhase('result');
      sessionStorage.setItem(KEY, JSON.stringify(next));
      track('finder_complete', { who: next.who, experience: next.experience, want: next.want });
    }
    focusStage();
  };
  const back = () => {
    if (idx === 0) setPhase('intro');
    else setIdx(idx - 1);
    focusStage();
  };

  // keyboard: 1..n answers, ← back
  useEffect(() => {
    if (phase !== 'quiz') return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, select, [contenteditable]') || e.metaKey || e.ctrlKey || e.altKey) return;
      const n = Number(e.key);
      const opts = finderOptions[q];
      if (n >= 1 && n <= opts.length) {
        e.preventDefault();
        choose(opts[n - 1]);
      } else if (e.key === 'ArrowLeft' || e.key === 'Backspace') {
        e.preventDefault();
        back();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="bg-court text-milk">
      <div className="relative overflow-hidden">
        <span className="strings-bg absolute inset-0 opacity-60" aria-hidden />
        <div className="container-x relative pt-6 lg:pt-8">
          <Breadcrumbs items={breadcrumbs} tone="dark" />
        </div>
        <div ref={stage} tabIndex={-1} className="container-x relative outline-none">
          {phase === 'intro' && <Intro onStart={start} />}
          {phase === 'quiz' && <Quiz q={q} qs={qs} idx={idx} answers={answers} onChoose={choose} onBack={back} />}
          {phase === 'result' && <Results items={items} strings={strings} answers={answers} onEdit={(i) => { setIdx(i); setPhase('quiz'); focusStage(); }} onRestart={() => { sessionStorage.removeItem(KEY); start(); }} />}
        </div>
      </div>
      {phase !== 'result' && <Method />}
      <noscript><p className="container-x pb-10">{d.finder.lead}</p></noscript>
    </div>
  );
}

/* ---------------- intro ---------------- */
function Intro({ onStart }: { onStart: (a?: Answers) => void }) {
  const { d } = useI18n();
  const levels: ('beginner' | 'amateur' | 'advanced' | 'kid')[] = ['beginner', 'amateur', 'advanced', 'kid'];
  return (
    <section className="grid grid-cols-1 items-center gap-8 pt-8 pb-16 lg:grid-cols-12 lg:pt-12 lg:pb-24" aria-labelledby="finder-title">
      <div className="lg:col-span-6">
        <p className="eyebrow text-ball">{d.home.finderBadge}</p>
        <h1 id="finder-title" className="mt-4 text-display" data-reveal-lines>{d.finder.title}</h1>
        <p className="mt-6 max-w-xl text-[1.2rem] leading-relaxed text-milk/85">{d.finder.lead}</p>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <button type="button" onClick={() => onStart()} className="btn btn-primary btn-lg">
            <span className="roll" data-label={d.finder.start}><span>{d.finder.start}</span></span>
            <Icon name="arrowRight" size={20} className="btn-icon" />
          </button>
          <span className="flex items-center gap-2 font-semibold text-milk/80"><Icon name="clock" size={20} />{d.finder.minutes}</span>
        </div>
        <div className="mt-10">
          <p className="font-semibold text-milk/80">{d.finder.teaserLead}</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {levels.map((l) => (
              <li key={l}>
                <button type="button" onClick={() => onStart(answersFromLevel(l))} className="chip chip-dark">
                  {d.levels[l]}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="relative lg:col-span-6">
        <div className="relative mx-auto aspect-square max-w-[34rem]">
          <span className="absolute inset-[12%] rounded-full bg-court-600/50 blur-3xl" aria-hidden />
          <Image src="/img/art/finder-trio.webp" alt="" fill priority sizes="(min-width:1024px) 40vw, 90vw" className="hero-float object-contain drop-shadow-[0_40px_50px_rgba(0,0,0,.35)]" />
        </div>
        <Scoreboard score="0" label={d.finder.score} step={d.finder.minutes} className="absolute bottom-2 left-0 w-[min(100%,20rem)] sm:bottom-8" />
      </div>
    </section>
  );
}

/* ---------------- scoreboard ---------------- */
function Scoreboard({ score, label, step, pips, className = '' }: { score: string; label: string; step: string; pips?: { n: number; done: number }; className?: string }) {
  return (
    <div className={`rounded-[0.9rem] bg-graphite p-4 text-milk shadow-[0_20px_50px_rgba(0,0,0,.35)] ring-1 ring-white/10 ${className}`}>
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[0.78rem] font-bold tracking-[0.14em] text-milk/70 uppercase">{label}</p>
          <p className="mt-1 text-[0.95rem] font-semibold">{step}</p>
        </div>
        <span key={score} className="pop min-w-[4.5rem] rounded-md bg-black/40 px-3 py-1.5 text-center font-display text-[2rem] leading-none font-bold tracking-tight text-ball tabular" aria-live="polite">{score}</span>
      </div>
      {pips && (
        <div className="mt-3 flex gap-1.5" aria-hidden>
          {Array.from({ length: pips.n }, (_, i) => (
            <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${i < pips.done ? 'bg-ball' : i === pips.done ? 'bg-milk/45' : 'bg-white/12'}`} />
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------- quiz ---------------- */
function Quiz({ q, qs, idx, answers, onChoose, onBack }: { q: QKey; qs: QKey[]; idx: number; answers: Answers; onChoose: (v: string) => void; onBack: () => void }) {
  const { d } = useI18n();
  const opts = finderOptions[q];
  const meta = d.finder.q[q] as { t: string; o: Record<string, string> };
  const hint = (d.finder.hints as Record<string, string | undefined>)[q];
  const scores = (d.finder.scores as Record<number, string[]>)[qs.length] ?? [];
  return (
    <section className="grid grid-cols-1 gap-8 pt-8 pb-16 lg:grid-cols-12 lg:gap-12 lg:pt-12 lg:pb-24" aria-labelledby="q-title">
      <div className="lg:col-span-4">
        <Scoreboard score={scores[idx] ?? String(idx)} label={d.finder.score} step={fmt(d.finder.step, { i: idx + 1, n: qs.length })} pips={{ n: qs.length, done: idx }} />
        <button type="button" onClick={onBack} className="mt-5 inline-flex items-center gap-2 font-semibold text-milk/85 hover:text-milk">
          <Icon name="arrowLeft" size={20} />{d.finder.back}
        </button>
        <p className="mt-6 hidden text-[0.95rem] text-milk/70 lg:block">{fmt(d.finder.keyHint, { n: opts.length })}</p>
      </div>
      <div key={q} className="q-in lg:col-span-8">
        <h2 id="q-title" className="text-h1">{meta.t}</h2>
        {hint && <p className="mt-3 max-w-2xl text-[1.1rem] text-milk/80">{hint}</p>}
        <ul className={`mt-8 grid grid-cols-1 gap-3 ${opts.length === 2 ? 'sm:grid-cols-2' : opts.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
          {opts.map((o, i) => {
            const active = answers[q] === o;
            return (
              <li key={o} className="q-opt" style={{ ['--i' as string]: i }}>
                <button
                  type="button"
                  onClick={() => onChoose(o)}
                  aria-pressed={active}
                  className={`group flex h-full min-h-[5.5rem] w-full items-center gap-4 rounded-[0.9rem] border px-5 py-4 text-left transition-all duration-300 ease-[var(--ease-out-expo)] hover:-translate-y-0.5 ${active ? 'border-ball bg-ball text-graphite' : 'border-white/20 bg-white/6 hover:border-milk/60 hover:bg-white/10'}`}
                >
                  <span className={`grid size-9 flex-none place-items-center rounded-full text-[0.95rem] font-bold tabular ${active ? 'bg-graphite text-ball' : 'bg-white/10 text-milk group-hover:bg-ball group-hover:text-graphite'}`}>{i + 1}</span>
                  <span className="text-[1.2rem] leading-snug font-semibold sm:text-[1.3rem]">{meta.o[o]}</span>
                  <Icon name="arrowRight" size={20} className={`ml-auto flex-none transition-transform duration-300 group-hover:translate-x-1 ${active ? '' : 'opacity-50'}`} />
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- results ---------------- */
function reasonText(r: Reason, d: ReturnType<typeof useI18n>['d']) {
  const R = d.finder.reasons as Record<string, string>;
  const P = d.product as unknown as Record<string, string>;
  switch (r.k) {
    case 'head':
    case 'weight':
    case 'ra':
      return fmt(R[r.k], { n: r.n, t: R[r.t] });
    case 'play':
      return fmt(R.play, { t: P[r.t].toLowerCase() });
    case 'length':
      return fmt(R.length, { n: r.n, a: r.a });
  }
}

function Results({ items, strings, answers, onEdit, onRestart }: { items: FinderRacket[]; strings: Record<StringKey, FinderString | null>; answers: Answers; onEdit: (i: number) => void; onRestart: () => void }) {
  const { d } = useI18n();
  const recs = useMemo(() => recommend(items, answers), [items, answers]);
  const pool = items.filter((r) => r.card.inStock && (answers.who === 'kid' || r.kind === 'adult')).length;
  const qs = questionsFor(answers);
  const tgText = `${d.finder.title}: ${qs.map((k) => (d.finder.q[k] as { o: Record<string, string> }).o[answers[k]!]).join(', ')}. ${recs.map((r) => `${r.item.card.brandName} ${r.item.card.name}`).join(' / ')}`;
  return (
    <section className="pt-8 pb-16 lg:pt-12 lg:pb-24" aria-labelledby="res-title">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow text-ball">{d.finder.game}</p>
          <h1 id="res-title" className="mt-3 text-display" data-reveal-lines>{d.finder.result}</h1>
          <p className="mt-4 text-[1.15rem] text-milk/85">{fmt(d.finder.resultLead, { n: pool })}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onRestart} className="btn btn-ghost-light"><Icon name="refresh" size={20} />{d.finder.restart}</button>
          <a href={telegramWith(tgText)} target="_blank" rel="noopener noreferrer" className="btn btn-white"><Icon name="telegram" size={20} />{d.finder.askCoach}</a>
        </div>
      </div>

      <div className="mt-8">
        <p className="text-[0.9rem] font-bold tracking-[0.12em] text-milk/70 uppercase">{d.finder.yourAnswers}</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {qs.map((k, i) => (
            <li key={k}>
              <button type="button" onClick={() => onEdit(i)} className="chip chip-dark group" aria-label={`${(d.finder.q[k] as { t: string }).t} — ${d.finder.change}`}>
                {(d.finder.q[k] as { o: Record<string, string> }).o[answers[k]!]}
                <Icon name="edit" size={14} className="opacity-60 group-hover:opacity-100" />
              </button>
            </li>
          ))}
        </ul>
      </div>

      {recs.length === 0 ? (
        <div className="mt-10 rounded-[1rem] bg-white/8 p-8">
          <p className="text-h3">{d.finder.noResult}</p>
          <a href={telegramWith(tgText)} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-6"><Icon name="telegram" size={20} />{d.nav.telegram}</a>
        </div>
      ) : (
        <ol className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
          {recs.map((r, i) => <ResultCard key={r.item.card.id} r={r} rank={i} string={strings[r.stringKey]} />)}
        </ol>
      )}
      <p className="mt-10 flex max-w-2xl items-start gap-3 text-[1.05rem] text-milk/85"><Icon name="medal" className="mt-0.5 flex-none text-ball" />{d.finder.coachSays}</p>
    </section>
  );
}

function ResultCard({ r, rank, string }: { r: Recommendation; rank: number; string: FinderString | null }) {
  const { d, locale } = useI18n();
  const add = useAddToCart();
  const user = useUI((s) => s.user);
  const c = r.item.card;
  const top = rank === 0;
  const price = user?.role === 'coach' ? coachPrice(c.price) : c.price;
  const withString = r.stringKey !== 'kid' && string;
  const onAdd = (el: HTMLElement) => {
    add(
      {
        productId: c.id,
        variantId: r.item.variantId,
        qty: 1,
        stringing: withString ? { stringId: string!.id, tension: r.tension, stringName: string!.name, stringPrice: string!.price } : undefined,
        snap: { name: c.name, brand: c.brandName, slug: c.slug, image: c.images[0], label: r.item.variantLabel, price, type: c.type, maxQty: r.item.maxQty },
      },
      el,
    );
    track('finder_add', { item_id: c.id, rank });
  };
  return (
    <li
      data-reveal
      style={{ ['--d' as string]: rank * 110 }}
      className={`group relative flex flex-col overflow-hidden rounded-[1.1rem] bg-milk text-graphite ${top ? 'lg:col-span-12' : 'lg:col-span-6'}`}
    >
      <div className={`relative grid h-full grid-cols-1 ${top ? 'md:grid-cols-2' : 'sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)]'}`}>
        <div className={`relative min-h-[16rem] overflow-hidden bg-paper ${top ? 'aspect-[4/3] md:aspect-auto md:min-h-[30rem]' : 'aspect-[4/3] sm:aspect-auto'}`}>
          {top && <span className="strings-bg absolute inset-0 opacity-25" aria-hidden />}
          <Image src={c.images[0]} alt={`${c.brandName} ${c.name}`} fill sizes={top ? '(min-width:768px) 46vw, 92vw' : '(min-width:1024px) 16vw, 92vw'} className="object-contain p-[8%] transition-transform duration-[1.1s] ease-[var(--ease-out-expo)] group-hover:scale-[1.04] group-hover:rotate-[-3deg]" />
          <div className="absolute top-4 left-4 flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-full bg-graphite font-display text-[1rem] font-bold text-milk tabular">{rank + 1}</span>
            {top && <span className="badge badge-new">{d.finder.topPick}</span>}
          </div>
          <MatchRing value={r.match} label={fmt(d.finder.match, { n: r.match })} className="absolute top-3 right-3" />
        </div>
        <div className={`flex flex-col p-5 sm:p-6 ${top ? 'lg:p-10' : ''}`}>
          <p className="eyebrow">{c.brandName}</p>
          <h3 className={`mt-1 ${top ? 'text-h1' : 'text-h3'}`}>
            <LLink href={`/product/${c.slug}`} className="hover:underline">{c.name}</LLink>
          </h3>
          <p className="mt-2 text-ink-soft">{c.tagline}</p>
          <p className="mt-4 text-[0.82rem] font-bold tracking-[0.12em] text-ink-soft uppercase">{d.finder.why}</p>
          <ul className="mt-2 space-y-1.5">
            {r.reasons.map((x, i) => (
              <li key={i} className="flex items-start gap-2.5"><Icon name="check" size={18} strokeWidth={2.2} className="mt-0.5 flex-none text-court" /><span>{reasonText(x, d)}</span></li>
            ))}
          </ul>
          <div className="mt-4 flex items-start gap-3 rounded-[0.75rem] bg-court-50 p-3.5">
            <Icon name="strings" size={20} className="mt-0.5 flex-none text-court" />
            <p className="text-[0.95rem] leading-snug"><b className="block">{d.finder.stringRec}</b>{d.finder.strings[r.stringKey]}</p>
          </div>
          <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-3 pt-6">
            <p className="mr-auto">
              <span className="font-display text-[1.6rem] font-bold tracking-tight tabular">{money(price + (withString ? string!.price : 0), locale)}</span>
              {withString && <span className="block text-[0.88rem] text-ink-soft">{d.product.withStringing}</span>}
            </p>
            <button type="button" onClick={(e) => onAdd(e.currentTarget)} className="btn btn-dark">
              <Icon name="bag" size={20} />{withString ? d.finder.addWithString : d.product.addToCart}
            </button>
            {c.testDrive && <LLink href={`/product/${c.slug}#test-drive`} className="btn btn-outline">{d.finder.testDrive}</LLink>}
          </div>
        </div>
      </div>
    </li>
  );
}

function MatchRing({ value, label, className = '' }: { value: number; label: string; className?: string }) {
  const R = 26;
  const C = 2 * Math.PI * R;
  return (
    <span className={`grid place-items-center ${className}`} role="img" aria-label={label}>
      <svg width="68" height="68" viewBox="0 0 64 64" className="-rotate-90">
        <circle cx="32" cy="32" r={R} fill="var(--color-graphite)" stroke="rgba(255,255,255,.12)" strokeWidth="5" />
        <circle cx="32" cy="32" r={R} fill="none" stroke="var(--color-ball)" strokeWidth="5" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - value / 100)} className="match-ring" />
      </svg>
      <span className="absolute font-display text-[1.05rem] font-bold text-milk tabular">{value}%</span>
    </span>
  );
}

/* ---------------- method strip ---------------- */
function Method() {
  const { d } = useI18n();
  return (
    <section className="bg-court-800" aria-labelledby="method-title">
      <div className="container-x grid grid-cols-1 gap-8 py-14 lg:grid-cols-12 lg:py-20">
        <h2 id="method-title" className="text-h2 lg:col-span-4">{d.finder.methodTitle}</h2>
        <ol className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 lg:col-span-8">
          {d.finder.method.map((m, i) => (
            <li key={i} className="flex gap-4 border-t border-white/15 pt-5" data-reveal style={{ ['--d' as string]: i * 80 }}>
              <span className="font-display text-[1.6rem] leading-none font-bold text-ball tabular">0{i + 1}</span>
              <span className="text-[1.1rem]">{m}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
