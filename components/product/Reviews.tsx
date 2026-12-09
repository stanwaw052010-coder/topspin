'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { Level, Review } from '@/lib/types';
import { useI18n } from '../providers/I18n';
import { Stars } from '../ui/Stars';
import { Icon } from '../ui/Icon';
import { Field, TextArea, postJSON } from '../forms/fields';
import { dateFmt, plural } from '@/lib/i18n';

export function Reviews({ productId, reviews, rating }: { productId: string; reviews: Review[]; rating: number }) {
  const { d, locale } = useI18n();
  const [open, setOpen] = useState(false);
  const [limit, setLimit] = useState(4);
  const dist = [5, 4, 3, 2, 1].map((s) => reviews.filter((r) => r.rating === s).length);
  return (
    <section id="reviews" className="scroll-mt-32" aria-labelledby="reviews-title">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="reviews-title" className="text-h2">{d.product.reviews}</h2>
          {reviews.length > 0 ? (
            <div className="mt-6 rounded-[1rem] bg-paper p-6">
              <p className="flex items-end gap-3">
                <span className="font-display text-[3.6rem] leading-none font-bold tracking-[-0.04em] tabular">{rating.toFixed(1)}</span>
                <span className="pb-2"><Stars value={rating} size={18} /><span className="mt-1 block text-[0.9rem] text-ink-soft">{reviews.length} {plural(reviews.length, locale, { uk: ['відгук', 'відгуки', 'відгуків'], en: ['review', 'reviews'] })}</span></span>
              </p>
              <ul className="mt-5 space-y-1.5">
                {dist.map((n, i) => (
                  <li key={i} className="flex items-center gap-3 text-[0.88rem]">
                    <span className="w-3 tabular">{5 - i}</span>
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-milk-200"><span className="block h-full rounded-full bg-graphite" style={{ width: `${reviews.length ? (n / reviews.length) * 100 : 0}%` }} /></span>
                    <span className="w-5 text-right text-ink-soft tabular">{n}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="mt-4 text-ink-soft">{d.product.noReviews}</p>
          )}
          <button type="button" className="btn btn-dark mt-5 w-full sm:w-auto" onClick={() => setOpen(!open)} aria-expanded={open}>
            <Icon name="chat" size={20} /> {d.product.writeReview}
          </button>
        </div>
        <div className="lg:col-span-8">
          <AnimatePresence initial={false}>{open && <ReviewForm productId={productId} onDone={() => undefined} />}</AnimatePresence>
          <ul className="divide-y divide-line">
            {reviews.slice(0, limit).map((r) => (
              <li key={r.id} className="py-6 first:pt-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="grid size-10 place-items-center rounded-full bg-court-100 font-bold text-court-800">{r.author.slice(0, 1)}</span>
                  <span>
                    <span className="block font-semibold">{r.author}{r.city ? <span className="font-normal text-ink-soft"> · {r.city}</span> : null}</span>
                    <span className="block text-[0.85rem] text-ink-soft">{dateFmt(r.createdAt, locale)}{r.level ? ` · ${d.levels[r.level as Level]}` : ''}</span>
                  </span>
                  <Stars value={r.rating} size={15} className="ml-auto" />
                </div>
                {r.verified && <p className="mt-3 flex items-center gap-1.5 text-[0.85rem] font-semibold text-court-600"><Icon name="check" size={15} />{d.product.reviewVerified}</p>}
                <p className="mt-3 text-[1.02rem] leading-relaxed">{r.text}</p>
                {r.reply && (
                  <div className="mt-4 rounded-xl bg-paper p-4">
                    <p className="text-[0.85rem] font-bold text-court">{d.product.shopReply}</p>
                    <p className="mt-1 text-[0.95rem]">{r.reply}</p>
                  </div>
                )}
              </li>
            ))}
          </ul>
          {reviews.length > limit && <button type="button" className="btn btn-outline mt-2" onClick={() => setLimit((l) => l + 6)}>{d.catalog.loadMore}</button>}
        </div>
      </div>
    </section>
  );
}

function ReviewForm({ productId }: { productId: string; onDone: () => void }) {
  const { d } = useI18n();
  const [rating, setRating] = useState(0);
  const [author, setAuthor] = useState('');
  const [text, setText] = useState('');
  const [level, setLevel] = useState<Level | ''>('');
  const [err, setErr] = useState<Record<string, string>>({});
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  return (
    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
      <div className="mb-8 rounded-[1rem] bg-paper p-5 sm:p-7">
        {state === 'done' ? (
          <p className="flex items-center gap-3 font-semibold"><span className="grid size-9 place-items-center rounded-full bg-ball"><Icon name="check" size={18} /></span>{d.product.reviewDone}</p>
        ) : (
          <form
            noValidate
            onSubmit={async (e) => {
              e.preventDefault();
              const er: Record<string, string> = {};
              if (!rating) er.rating = d.common.required;
              if (author.trim().length < 2) er.author = d.common.required;
              if (text.trim().length < 10) er.text = d.common.required;
              setErr(er);
              if (Object.keys(er).length) return;
              setState('sending');
              const r = await postJSON('/api/reviews', { productId, author, rating, text, level: level || undefined });
              setState(r.ok ? 'done' : 'idle');
              if (!r.ok) setErr({ text: d.common.error });
            }}
          >
            <fieldset>
              <legend className="label">{d.product.rating}</legend>
              <div className="flex gap-1" role="radiogroup" aria-label={d.product.rating}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <button key={s} type="button" role="radio" aria-checked={rating === s} aria-label={`${s}`} onClick={() => setRating(s)} className="grid size-11 place-items-center rounded-lg transition hover:bg-milk-200">
                    <Icon name={s <= rating ? 'starFill' : 'star'} size={26} className={s <= rating ? 'text-graphite' : 'text-ink-soft'} />
                  </button>
                ))}
              </div>
              {err.rating && <p className="error-text">{err.rating}</p>}
            </fieldset>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label={d.product.reviewName} value={author} onChange={(e) => setAuthor(e.target.value)} error={err.author} autoComplete="given-name" />
              <div>
                <label className="label" htmlFor="rv-level">{d.product.reviewLevel}</label>
                <select id="rv-level" className="field" value={level} onChange={(e) => setLevel(e.target.value as Level)}>
                  <option value="">—</option>
                  {(['beginner', 'amateur', 'advanced', 'kid'] as const).map((l) => <option key={l} value={l}>{d.levels[l]}</option>)}
                </select>
              </div>
            </div>
            <TextArea className="mt-4" label={d.product.reviewText} value={text} onChange={(e) => setText(e.target.value)} error={err.text} rows={4} />
            <button type="submit" className="btn btn-dark mt-5" disabled={state === 'sending'}>{state === 'sending' ? d.common.sending : d.common.send}</button>
          </form>
        )}
      </div>
    </motion.div>
  );
}
