'use client';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { useUI } from '@/store/ui';
import { LLink, useI18n } from '../providers/I18n';
import { Icon } from '../ui/Icon';
import type { ProductCardData } from '@/lib/types';
import { fmt, money } from '@/lib/i18n';
import { track } from '@/lib/client/analytics';
import { createPortal } from 'react-dom';

interface Res { total: number; items: ProductCardData[]; categories: { id: string; name: string }[] }
const RKEY = 'ts-recent-q';

export function SearchOverlay() {
  const open = useUI((s) => s.searchOpen);
  const set = useUI((s) => s.set);
  const { d, locale, href } = useI18n();
  const router = useRouter();
  const [q, setQ] = useState('');
  const [res, setRes] = useState<Res | null>(null);
  const [loading, setLoading] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const [hi, setHi] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const close = () => set({ searchOpen: false });

  useEffect(() => {
    if (!open) return;
    try {
      setRecent(JSON.parse(localStorage.getItem(RKEY) ?? '[]'));
    } catch {}
    const html = document.documentElement;
    html.style.overflow = 'hidden';
    const t = setTimeout(() => input.current?.focus(), 50);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    document.addEventListener('keydown', onKey);
    return () => {
      html.style.overflow = '';
      clearTimeout(t);
      document.removeEventListener('keydown', onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      setRes(null);
      return;
    }
    setLoading(true);
    const ctl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(term)}&locale=${locale}&limit=6`, { signal: ctl.signal })
        .then((r) => r.json())
        .then((j: Res) => {
          setRes(j);
          setHi(-1);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }, 160);
    return () => {
      clearTimeout(t);
      ctl.abort();
    };
  }, [q, locale]);

  const remember = (term: string) => {
    const next = [term, ...recent.filter((r) => r !== term)].slice(0, 6);
    setRecent(next);
    try {
      localStorage.setItem(RKEY, JSON.stringify(next));
    } catch {}
  };

  const submit = (term = q) => {
    const t = term.trim();
    if (!t) return;
    remember(t);
    track('search', { search_term: t });
    close();
    router.push(href(`/search?q=${encodeURIComponent(t)}`));
  };

  const items = res?.items ?? [];

  if (typeof document === 'undefined') return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[85]" role="dialog" aria-modal="true" aria-label={d.search.title}>
          <motion.div className="absolute inset-0 bg-graphite/55 backdrop-blur-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} />
          <motion.div
            initial={{ y: '-100%' }}
            animate={{ y: 0 }}
            exit={{ y: '-100%' }}
            transition={{ type: 'tween', ease: [0.16, 1, 0.3, 1], duration: 0.55 }}
            className="absolute inset-x-0 top-0 max-h-dvh overflow-y-auto bg-milk shadow-2xl"
          >
            <div className="on-dark bg-court text-milk">
              <form
                className="container-x flex h-20 items-center gap-3 sm:h-24"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (hi >= 0 && items[hi]) {
                    close();
                    router.push(href(`/product/${items[hi].slug}`));
                  } else submit();
                }}
                role="search"
              >
                <Icon name="search" size={26} className="flex-none text-ball" />
                <input
                  ref={input}
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      setHi((h) => Math.min(items.length - 1, h + 1));
                    }
                    if (e.key === 'ArrowUp') {
                      e.preventDefault();
                      setHi((h) => Math.max(-1, h - 1));
                    }
                  }}
                  placeholder={d.search.placeholder}
                  aria-label={d.search.placeholder}
                  aria-controls="search-results"
                  aria-activedescendant={hi >= 0 ? `sr-${hi}` : undefined}
                  className="min-w-0 flex-1 bg-transparent font-display text-[1.6rem] font-semibold tracking-[-0.02em] text-milk placeholder:text-milk/45 focus:outline-none sm:text-[2.2rem]"
                  enterKeyHint="search"
                  autoComplete="off"
                />
                {loading && <span className="size-5 animate-spin rounded-full border-2 border-ball border-t-transparent" aria-hidden />}
                {q && (
                  <button type="button" className="icon-btn hover:bg-white/10" aria-label={d.common.reset} onClick={() => { setQ(''); input.current?.focus(); }}>
                    <Icon name="close" size={20} />
                  </button>
                )}
                <button type="button" className="ml-1 rounded-lg px-3 py-2 text-[0.95rem] font-semibold text-milk/80 hover:bg-white/10 hover:text-milk" onClick={close}>
                  {d.common.close}
                </button>
              </form>
            </div>

            <div className="container-x py-7 sm:py-9" id="search-results">
              {!res ? (
                <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
                  <div>
                    <p className="eyebrow text-ink-soft">{d.search.popular}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {d.search.popularQueries.map((pq) => (
                        <button key={pq} type="button" className="chip" onClick={() => setQ(pq)}>
                          {pq}
                        </button>
                      ))}
                    </div>
                  </div>
                  {recent.length > 0 && (
                    <div>
                      <p className="eyebrow text-ink-soft">{d.search.recent}</p>
                      <ul className="mt-3">
                        {recent.map((r) => (
                          <li key={r}>
                            <button type="button" className="flex w-full items-center gap-3 rounded-lg py-2 text-left text-[1.02rem] hover:text-court" onClick={() => setQ(r)}>
                              <Icon name="clock" size={18} className="text-ink-soft" /> {r}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ) : res.total === 0 ? (
                <div className="py-6">
                  <p className="font-display text-[1.6rem] font-bold tracking-[-0.02em]">{fmt(d.search.noResults, { q })}</p>
                  <p className="mt-2 max-w-xl text-ink-soft">{d.search.noResultsHint}</p>
                  <a href="https://t.me/topspin_ua" target="_blank" rel="noopener noreferrer" className="btn btn-court mt-5"><Icon name="telegram" size={20} />{d.nav.telegram}</a>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_16rem]">
                  <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {items.map((p, i) => (
                      <li key={p.id} id={`sr-${i}`}>
                        <LLink href={`/product/${p.slug}`} onClick={() => { remember(q.trim()); close(); }} className={`flex items-center gap-4 rounded-xl p-2.5 pr-4 transition ${hi === i ? 'bg-paper ring-2 ring-court' : 'bg-paper hover:ring-1 hover:ring-line'}`}>
                          <span className="relative size-[4.5rem] flex-none rounded-lg bg-milk">
                            <Image src={p.images[0]} alt="" fill sizes="72px" className="object-contain p-1.5" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-[0.78rem] font-bold tracking-[0.07em] text-ink-soft uppercase">{p.brandName}</span>
                            <span className="block truncate font-semibold">{p.name}</span>
                            <span className="mt-0.5 block text-[0.95rem] font-bold tabular">{p.minPrice ? `${d.common.from} ` : ''}{money(p.minPrice ?? p.price, locale)}</span>
                          </span>
                        </LLink>
                      </li>
                    ))}
                  </ul>
                  <div>
                    {res.categories.length > 0 && (
                      <>
                        <p className="eyebrow text-ink-soft">{d.search.categories}</p>
                        <ul className="mt-3 space-y-1">
                          {res.categories.map((c) => (
                            <li key={c.id}>
                              <LLink href={`/catalog/${c.id}`} onClick={close} className="flex items-center justify-between rounded-lg py-1.5 font-semibold hover:text-court">
                                {c.name} <Icon name="arrowRight" size={18} />
                              </LLink>
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                    <button type="button" onClick={() => submit()} className="btn btn-dark mt-5 w-full">
                      {fmt(d.search.allResults, { n: res.total })}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
