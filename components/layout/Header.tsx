'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { Logo, BallMark } from '../brand/Logo';
import { Icon, type IconName } from '../ui/Icon';
import { LLink, useI18n } from '../providers/I18n';
import { useUI } from '@/store/ui';
import { useCart, cartCount } from '@/store/cart';
import { useLists } from '@/store/lists';
import { href as hrefFor, stripLocale } from '@/lib/i18n/config';
import { money } from '@/lib/i18n';
import { Sheet } from '../ui/Sheet';

export interface MenuCat {
  id: string;
  name: string;
  href: string;
  count: number;
  icon: IconName;
  short: string;
  types: { label: string; href: string }[];
  levels?: { label: string; hint: string; href: string }[];
  brands: { label: string; href: string }[];
  feature?: { name: string; brand: string; price: number; image: string; href: string; tagline: string };
}

const TG = 'https://t.me/topspin_ua';

export function Header({ menu }: { menu: MenuCat[] }) {
  const { d, locale, href } = useI18n();
  const pathname = usePathname();
  const [open, setOpen] = useState<string | null>(null);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [msg, setMsg] = useState(0);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const menuOpen = useUI((s) => s.menuOpen);
  const setUI = useUI((s) => s.set);
  const hydrated = useUI((s) => s.hydrated);
  const lines = useCart((s) => s.lines);
  const favs = useLists((s) => s.favorites.length);
  const cmp = useLists((s) => s.compare.length);
  const user = useUI((s) => s.user);
  const count = hydrated ? cartCount(lines) : 0;
  const bare = stripLocale(pathname);
  const otherLocale = locale === 'uk' ? 'en' : 'uk';

  // headroom
  useEffect(() => {
    let last = window.scrollY;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 8);
        if (Math.abs(y - last) > 6) {
          setHidden(y > last && y > 220);
          last = y;
        }
        ticking = false;
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setMsg((m) => (m + 1) % d.topbar.msgs.length), 4800);
    return () => clearInterval(t);
  }, [d.topbar.msgs.length]);

  useEffect(() => setOpen(null), [pathname]);
  useEffect(() => {
    if (open) setHidden(false);
  }, [open]);

  const enter = useCallback((id: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    if (openTimer.current) clearTimeout(openTimer.current);
    openTimer.current = setTimeout(() => setOpen(id), 90);
  }, []);
  const leave = useCallback(() => {
    if (openTimer.current) clearTimeout(openTimer.current);
    closeTimer.current = setTimeout(() => setOpen(null), 160);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const active = menu.find((m) => m.id === open);
  const isActive = (h: string) => bare === h || bare.startsWith(`${h}/`);

  return (
    <>
      <header className={`sticky top-0 z-50 transition-transform duration-500 ease-[var(--ease-out-expo)] ${hidden && !menuOpen ? '-translate-y-full' : ''}`} onMouseLeave={leave}>
        {/* top bar */}
        <div className="bg-court-950 text-milk/90">
          <div className="container-x flex h-9 items-center justify-between gap-4 text-[0.84rem]">
            <div className="relative h-5 min-w-0 flex-1 overflow-hidden" aria-live="off">
              <AnimatePresence mode="wait" initial={false}>
                <motion.p key={msg} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }} className="absolute inset-0 truncate font-medium">
                  {d.topbar.msgs[msg]}
                </motion.p>
              </AnimatePresence>
            </div>
            <div className="hidden items-center gap-5 md:flex">
              <a href="tel:+380671234567" className="tabular font-semibold hover:text-ball">{d.topbar.phone}</a>
              <a href={TG} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-ball"><Icon name="telegram" size={16} />Telegram</a>
              <span className="h-4 w-px bg-white/20" aria-hidden />
              <LangSwitch bare={bare} locale={locale} other={otherLocale} />
            </div>
          </div>
        </div>

        {/* main bar */}
        <div className={`on-dark bg-court text-milk transition-shadow duration-300 ${scrolled ? 'shadow-[0_10px_30px_-18px_rgba(0,0,0,.6)]' : ''}`}>
          <div className="container-x flex h-16 items-center gap-2 sm:gap-4 lg:h-[4.5rem]">
            <button type="button" className="icon-btn -ml-2 hover:bg-white/10 lg:hidden" aria-label={d.nav.menu} aria-expanded={menuOpen} onClick={() => setUI({ menuOpen: true })}>
              <Icon name="menu" size={24} />
            </button>
            <LLink href="/" className="group flex-none" aria-label="TOPSPIN — на головну">
              <Logo className="logo-hover h-[1.15rem] w-auto text-milk sm:h-[1.35rem] lg:h-6" seamColor="var(--color-court)" />
            </LLink>

            <button
              type="button"
              onClick={() => setUI({ searchOpen: true })}
              className="mx-auto hidden h-11 w-full max-w-[26rem] items-center gap-3 rounded-[0.625rem] bg-white/8 px-4 text-left text-[0.95rem] text-milk/75 ring-1 ring-white/15 transition hover:bg-white/12 hover:ring-white/30 md:flex"
            >
              <Icon name="search" size={20} />
              <span className="flex-1 truncate">{d.nav.searchPlaceholder}</span>
              <kbd className="rounded border border-white/25 px-1.5 text-[0.75rem] font-semibold text-milk/70">/</kbd>
            </button>

            <div className="ml-auto flex items-center gap-0.5 sm:gap-1 md:ml-0">
              <LLink href="/stringing/book" className="btn btn-primary btn-sm mr-2 hidden xl:inline-flex">
                <Icon name="tension" size={18} />
                <span className="roll" data-label={d.nav.stringingCta}><span>{d.nav.stringingCta}</span></span>
              </LLink>
              <button type="button" className="icon-btn hover:bg-white/10 md:hidden" aria-label={d.nav.search} onClick={() => setUI({ searchOpen: true })}>
                <Icon name="search" />
              </button>
              <HeaderIcon href="/compare" icon="compare" label={d.nav.compare} count={hydrated ? cmp : 0} className="hidden lg:inline-grid" />
              <HeaderIcon href="/favorites" icon="heart" label={d.nav.favorites} count={hydrated ? favs : 0} className="hidden sm:inline-grid" />
              <HeaderIcon href="/account" icon="user" label={user ? user.name : d.nav.account} dot={!!user} className="hidden sm:inline-grid" />
              <button type="button" className="icon-btn relative hover:bg-white/10" aria-label={`${d.nav.cart}${count ? `: ${count}` : ''}`} onClick={() => setUI({ cartOpen: true })} data-cart-target>
                <Icon name="bag" />
                {count > 0 && (
                  <span key={count} className="pop absolute top-1 right-0.5 grid h-[1.15rem] min-w-[1.15rem] place-items-center rounded-full bg-ball px-1 text-[0.7rem] font-bold text-graphite tabular">
                    {count}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* nav tier */}
          <nav aria-label={d.nav.catalog} className="hidden border-t border-white/10 lg:block" ref={navRef}>
            <div className="container-x flex h-12 items-stretch justify-between gap-2">
              <ul className="-ml-3 flex items-stretch">
                {menu.map((m) => (
                  <li key={m.id} className="flex" onMouseEnter={() => enter(m.id)}>
                    <LLink
                      href={m.href}
                      className={`relative flex items-center px-3 text-[0.95rem] font-semibold tracking-[-0.005em] transition-colors xl:px-3.5 ${open === m.id || isActive(m.href) ? 'text-ball' : 'text-milk hover:text-ball'}`}
                      aria-expanded={open === m.id}
                      aria-haspopup="true"
                      onFocus={() => setOpen(m.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'ArrowDown') {
                          e.preventDefault();
                          setOpen(m.id);
                          setTimeout(() => document.querySelector<HTMLElement>('#mega a')?.focus(), 30);
                        }
                      }}
                    >
                      {m.name}
                      <span className={`absolute inset-x-3 bottom-0 h-[3px] origin-left rounded-t bg-ball transition-transform duration-500 ease-[var(--ease-out-expo)] ${open === m.id || isActive(m.href) ? 'scale-x-100' : 'scale-x-0'}`} />
                    </LLink>
                  </li>
                ))}
                <li className="flex" onMouseEnter={() => enter('')}>
                  <LLink href="/promotions" className={`flex items-center px-3 text-[0.95rem] font-semibold xl:px-3.5 ${isActive('/promotions') ? 'text-ball' : 'text-[#f0a37f] hover:text-ball'}`}>
                    {d.nav.promotions}
                  </LLink>
                </li>
              </ul>
              <LLink href="/racket-finder" className="group my-2 flex items-center gap-2 rounded-lg px-3 text-[0.95rem] font-semibold text-milk ring-1 ring-white/20 transition hover:bg-white/8 hover:ring-ball/60" onMouseEnter={() => enter('')}>
                <BallMark className="size-5 transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:rotate-[200deg]" />
                {d.nav.finder}
              </LLink>
            </div>
          </nav>
        </div>

        {/* mega menu */}
        <AnimatePresence>
          {active && (
            <motion.div
              id="mega"
              key="mega"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6, transition: { duration: 0.18 } }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-x-0 top-full hidden border-b border-line bg-milk text-graphite shadow-[0_30px_60px_-30px_rgba(17,45,34,.35)] lg:block"
              onMouseEnter={() => closeTimer.current && clearTimeout(closeTimer.current)}
              onMouseLeave={leave}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={active.id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }} className="container-x grid grid-cols-12 gap-8 py-9">
                  <div className="col-span-3">
                    <p className="eyebrow text-court-600">{active.short}</p>
                    <LLink href={active.href} className="group mt-3 block font-display text-[2.4rem] leading-none font-bold tracking-[-0.035em]">
                      <span className="link-u">{active.name}</span>
                      <Icon name="arrowRight" size={28} className="ml-2 inline-block transition-transform duration-500 group-hover:translate-x-1" />
                    </LLink>
                    <p className="mt-3 text-[0.95rem] text-ink-soft">{active.count} {locale === 'uk' ? 'товарів' : 'products'}</p>
                  </div>
                  <div className={`col-span-5 grid gap-8 ${active.levels ? 'grid-cols-3' : 'grid-cols-2'}`}>
                    {active.levels && <MegaCol title={d.nav.byLevel} items={active.levels} />}
                    <MegaCol title={d.nav.byType} items={active.types} />
                    {active.brands.length > 0 && <MegaCol title={d.nav.byBrand} items={active.brands} />}
                  </div>
                  <div className="col-span-4">
                    {active.id === 'rackets' ? (
                      <LLink href="/racket-finder" className="group relative flex h-full min-h-[15rem] flex-col justify-between overflow-hidden rounded-2xl bg-court p-6 text-milk">
                        <div className="strings-bg absolute inset-0 opacity-60" aria-hidden />
                        <div className="relative">
                          <p className="eyebrow text-ball">{d.home.finderBadge}</p>
                          <p className="mt-2 max-w-[15rem] font-display text-[1.7rem] leading-[1.05] font-bold tracking-[-0.03em]">{d.nav.helpChoose}</p>
                          <p className="mt-2 max-w-[15rem] text-[0.95rem] text-milk/80">{d.nav.finderPitch}</p>
                        </div>
                        <span className="relative mt-4 inline-flex items-center gap-2 font-semibold text-ball">{d.nav.finderStart}<Icon name="arrowRight" size={20} className="transition-transform duration-500 group-hover:translate-x-1" /></span>
                        <Image src="/img/art/finder-trio.webp" alt="" width={360} height={360} className="pointer-events-none absolute -right-10 -bottom-12 w-[62%] rotate-[8deg] transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:rotate-[2deg]" />
                      </LLink>
                    ) : active.feature ? (
                      <LLink href={active.feature.href} className="group grid h-full grid-cols-[1fr_1.1fr] items-center gap-4 rounded-2xl bg-paper p-5">
                        <div className="relative aspect-square">
                          <Image src={active.feature.image} alt={active.feature.name} fill sizes="200px" className="object-contain transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-105 group-hover:-rotate-3" />
                        </div>
                        <div>
                          <p className="eyebrow text-court-600">{d.nav.popular}</p>
                          <p className="mt-2 text-[0.9rem] font-semibold text-ink-soft">{active.feature.brand}</p>
                          <p className="font-display text-[1.35rem] leading-tight font-bold tracking-[-0.02em]">{active.feature.name}</p>
                          <p className="mt-1.5 line-clamp-2 text-[0.92rem] text-ink-soft">{active.feature.tagline}</p>
                          <p className="mt-3 text-[1.1rem] font-bold tabular">{money(active.feature.price, locale)}</p>
                        </div>
                      </LLink>
                    ) : null}
                  </div>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
      <MobileMenu menu={menu} bare={bare} />
    </>
  );
}

function MegaCol({ title, items }: { title: string; items: { label: string; href: string; hint?: string }[] }) {
  return (
    <div>
      <p className="eyebrow text-ink-soft">{title}</p>
      <ul className="mt-4 space-y-1">
        {items.map((it) => (
          <li key={it.href + it.label}>
            <LLink href={it.href} className="group -mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 transition-colors hover:bg-milk-200">
              <span>
                <span className="block text-[1.05rem] font-semibold leading-snug">{it.label}</span>
                {it.hint && <span className="block text-[0.85rem] leading-snug text-ink-soft">{it.hint}</span>}
              </span>
              <Icon name="arrowRight" size={16} className="flex-none opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
            </LLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

function HeaderIcon({ href, icon, label, count, dot, className = '' }: { href: string; icon: IconName; label: string; count?: number; dot?: boolean; className?: string }) {
  return (
    <LLink href={href} className={`icon-btn relative hover:bg-white/10 ${className}`} aria-label={count ? `${label}: ${count}` : label} title={label}>
      <Icon name={icon} />
      {!!count && <span className="absolute top-1 right-0.5 grid h-[1.15rem] min-w-[1.15rem] place-items-center rounded-full bg-milk px-1 text-[0.7rem] font-bold text-court tabular">{count}</span>}
      {dot && <span className="absolute top-2 right-2 size-2 rounded-full bg-ball ring-2 ring-court" />}
    </LLink>
  );
}

function LangSwitch({ bare, locale, other }: { bare: string; locale: string; other: 'uk' | 'en' }) {
  return (
    <span className="flex items-center gap-1 font-semibold" aria-label="Language">
      <span aria-current="true" className="text-ball">{locale === 'uk' ? 'UA' : 'EN'}</span>
      <span className="text-white/30">/</span>
      <a href={hrefFor(other, bare)} hrefLang={other} lang={other} className="text-milk/70 hover:text-milk">{other === 'uk' ? 'UA' : 'EN'}</a>
    </span>
  );
}

function MobileMenu({ menu, bare }: { menu: MenuCat[]; bare: string }) {
  const { d, locale } = useI18n();
  const open = useUI((s) => s.menuOpen);
  const set = useUI((s) => s.set);
  const [sub, setSub] = useState<string | null>(null);
  const close = useCallback(() => set({ menuOpen: false }), [set]);
  const other = locale === 'uk' ? 'en' : 'uk';
  const cur = menu.find((m) => m.id === sub);
  useEffect(() => {
    if (!open) setSub(null);
  }, [open]);

  return (
    <Sheet open={open} onClose={close} side="left" width="max-w-[26rem]" tone="dark" hideHeader labelledBy="mm-title">
      <div className="flex h-full flex-col">
        <div className="flex h-16 items-center justify-between px-4">
          <span id="mm-title" className="sr-only">{d.nav.menu}</span>
          {cur ? (
            <button type="button" className="flex items-center gap-2 font-semibold" onClick={() => setSub(null)}>
              <Icon name="arrowLeft" /> {d.common.back}
            </button>
          ) : (
            <Logo className="h-5 w-auto text-milk" />
          )}
          <button type="button" className="icon-btn hover:bg-white/10" aria-label={d.common.close} onClick={close}>
            <Icon name="close" />
          </button>
        </div>
        <div className="relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-4 pb-6">
          <AnimatePresence mode="wait" initial={false}>
            {!cur ? (
              <motion.div key="root" initial={{ x: -30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -30, opacity: 0 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}>
                <div className="grid grid-cols-2 gap-2">
                  <LLink href="/stringing/book" className="btn btn-primary col-span-2" onClick={close}>
                    <Icon name="tension" size={20} /> {d.nav.stringingCta}
                  </LLink>
                  <LLink href="/racket-finder" className="btn btn-ghost-light btn-sm col-span-2" onClick={close}>
                    <BallMark className="size-5" /> {d.nav.finder}
                  </LLink>
                </div>
                <ul className="mt-5 divide-y divide-white/10 border-y border-white/10">
                  {menu.map((m, i) => (
                    <motion.li key={m.id} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.03 * i + 0.05 }}>
                      <button type="button" className="flex w-full items-center gap-4 py-3.5 text-left" onClick={() => setSub(m.id)}>
                        <span className="grid size-10 flex-none place-items-center rounded-lg bg-white/8 text-ball"><Icon name={m.icon} /></span>
                        <span className="flex-1">
                          <span className="block text-[1.15rem] font-semibold leading-tight">{m.name}</span>
                          <span className="block text-[0.85rem] text-milk/65">{m.short}</span>
                        </span>
                        <Icon name="chevronRight" size={20} className="text-milk/60" />
                      </button>
                    </motion.li>
                  ))}
                  <li>
                    <LLink href="/promotions" onClick={close} className="flex items-center gap-4 py-3.5">
                      <span className="grid size-10 flex-none place-items-center rounded-lg bg-clay/25 text-[#f0a37f]"><Icon name="percent" /></span>
                      <span className="text-[1.15rem] font-semibold">{d.nav.promotions}</span>
                    </LLink>
                  </li>
                </ul>
                <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2.5 text-[0.98rem] text-milk/85">
                  {[
                    ['/stringing', d.nav.stringingShort],
                    ['/clubs', d.nav.clubs],
                    ['/delivery', d.nav.delivery],
                    ['/returns', d.nav.returns],
                    ['/about', d.nav.about],
                    ['/contacts', d.nav.contacts],
                    ['/blog', d.nav.blog],
                    ['/faq', d.nav.faq],
                    ['/favorites', d.nav.favorites],
                    ['/compare', d.nav.compare],
                    ['/account', d.nav.account],
                    ['/catalog/gift', d.nav.gift],
                  ].map(([h, l]) => (
                    <li key={h}>
                      <LLink href={h} onClick={close} className="hover:text-ball">{l}</LLink>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ) : (
              <motion.div key={cur.id} initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 30, opacity: 0 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}>
                <LLink href={cur.href} onClick={close} className="flex items-center justify-between py-2">
                  <span className="font-display text-[2rem] font-bold tracking-[-0.03em]">{cur.name}</span>
                  <Icon name="arrowRight" />
                </LLink>
                <p className="text-[0.92rem] text-milk/70">{d.common.showAll} · {cur.count}</p>
                {cur.levels && (
                  <>
                    <p className="eyebrow mt-6 text-milk/60">{d.nav.byLevel}</p>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      {cur.levels.map((l) => (
                        <LLink key={l.href} href={l.href} onClick={close} className="rounded-xl bg-white/7 p-3 ring-1 ring-white/10">
                          <span className="block font-semibold">{l.label}</span>
                          <span className="block text-[0.82rem] leading-snug text-milk/65">{l.hint}</span>
                        </LLink>
                      ))}
                    </div>
                  </>
                )}
                <p className="eyebrow mt-6 text-milk/60">{d.nav.byType}</p>
                <ul className="mt-2">
                  {cur.types.map((t) => (
                    <li key={t.href}>
                      <LLink href={t.href} onClick={close} className="flex items-center justify-between border-b border-white/10 py-3 text-[1.05rem] font-medium">
                        {t.label} <Icon name="chevronRight" size={18} className="text-milk/50" />
                      </LLink>
                    </li>
                  ))}
                </ul>
                {cur.brands.length > 0 && (
                  <>
                    <p className="eyebrow mt-6 text-milk/60">{d.nav.byBrand}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {cur.brands.map((b) => (
                        <LLink key={b.href} href={b.href} onClick={close} className="rounded-lg px-3 py-2 text-[0.95rem] font-semibold ring-1 ring-white/20">
                          {b.label}
                        </LLink>
                      ))}
                    </div>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="border-t border-white/10 px-4 py-4">
          <div className="flex items-center justify-between gap-3">
            <a href="tel:+380671234567" className="flex items-center gap-2 font-semibold tabular"><Icon name="phone" size={20} />{d.topbar.phone}</a>
            <a href={hrefFor(other, bare)} hrefLang={other} className="rounded-lg px-3 py-1.5 font-semibold ring-1 ring-white/25">{other === 'en' ? 'English' : 'Українська'}</a>
          </div>
          <a href={TG} target="_blank" rel="noopener noreferrer" className="btn btn-ghost-light btn-sm mt-3 w-full"><Icon name="telegram" size={20} />{d.nav.telegram}</a>
        </div>
      </div>
    </Sheet>
  );
}
