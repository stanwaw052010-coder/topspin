'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useCart } from '@/store/cart';
import { useLists } from '@/store/lists';
import { useUI } from '@/store/ui';

/** Hydrates persisted stores, loads session, runs the scroll-reveal observer. */
export function ClientRoot() {
  const pathname = usePathname();

  useEffect(() => {
    Promise.all([useCart.persist.rehydrate(), useLists.persist.rehydrate()]).then(() => useUI.getState().set({ hydrated: true }));
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'ts-cart') useCart.persist.rehydrate();
      if (e.key === 'ts-lists') useLists.persist.rehydrate();
    };
    window.addEventListener('storage', onStorage);
    fetch('/api/me', { cache: 'no-store' })
      .then((r) => r.json())
      .then((j) => useUI.getState().set({ user: j.user, userLoaded: true }))
      .catch(() => useUI.getState().set({ userLoaded: true }));
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(t.tagName) && !t.isContentEditable) {
        e.preventDefault();
        useUI.getState().set({ searchOpen: true });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  // close overlays on navigation
  useEffect(() => {
    useUI.getState().set({ menuOpen: false, searchOpen: false });
  }, [pathname]);

  // scroll reveal — re-scan after each navigation and on DOM mutations
  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('[data-reveal],[data-reveal-lines]').forEach((el) => el.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    );
    const scan = () => document.querySelectorAll('[data-reveal]:not(.is-in),[data-reveal-lines]:not(.is-in),[data-draw]:not(.is-in)').forEach((el) => io.observe(el));
    scan();
    const mo = new MutationObserver(() => scan());
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);

  return null;
}
