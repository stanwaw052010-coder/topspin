'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Icon } from './Icon';

let locks = 0;
function lockScroll(on: boolean) {
  const el = document.documentElement;
  if (on) {
    if (locks++ === 0) {
      const sb = window.innerWidth - el.clientWidth;
      el.style.setProperty('--sbw', `${sb}px`);
      el.style.overflow = 'hidden';
      el.style.paddingRight = `${sb}px`;
    }
  } else if (--locks <= 0) {
    locks = 0;
    el.style.overflow = '';
    el.style.paddingRight = '';
  }
}

const focusables = 'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';

/** Accessible dialog: side drawer, bottom sheet on mobile, or centered modal. */
export function Sheet({
  open,
  onClose,
  title,
  side = 'right',
  children,
  footer,
  width = 'max-w-[30rem]',
  labelledBy,
  hideHeader,
  tone = 'light',
}: {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  side?: 'right' | 'left' | 'center' | 'top';
  children: ReactNode;
  footer?: ReactNode;
  width?: string;
  labelledBy?: string;
  hideHeader?: boolean;
  tone?: 'light' | 'dark';
}) {
  const ref = useRef<HTMLDivElement>(null);
  const prev = useRef<Element | null>(null);

  useEffect(() => {
    if (!open) return;
    prev.current = document.activeElement;
    lockScroll(true);
    const t = setTimeout(() => {
      const el = ref.current?.querySelector<HTMLElement>('[data-autofocus]') ?? ref.current?.querySelector<HTMLElement>(focusables);
      el?.focus({ preventScroll: true });
    }, 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
      if (e.key === 'Tab' && ref.current) {
        const els = [...ref.current.querySelectorAll<HTMLElement>(focusables)].filter((x) => x.offsetParent !== null);
        if (!els.length) return;
        const first = els[0], last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      lockScroll(false);
      document.removeEventListener('keydown', onKey);
      (prev.current as HTMLElement | null)?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  if (typeof document === 'undefined') return null;

  const panel = {
    right: { cls: `right-0 top-0 h-dvh w-full ${width}`, init: { x: '100%' }, anim: { x: 0 } },
    left: { cls: `left-0 top-0 h-dvh w-full ${width}`, init: { x: '-100%' }, anim: { x: 0 } },
    top: { cls: 'left-0 right-0 top-0 max-h-dvh w-full', init: { y: '-100%' }, anim: { y: 0 } },
    center: { cls: `inset-x-0 bottom-0 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 w-full ${width} max-h-[92dvh] sm:max-h-[88dvh] rounded-t-2xl sm:rounded-2xl`, init: { y: 40, opacity: 0 }, anim: { y: 0, opacity: 1 } },
  }[side];

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80]" role="presentation">
          <motion.div className="absolute inset-0 bg-graphite/55 backdrop-blur-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} onClick={onClose} />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelledBy ?? 'sheet-title'}
            className={`absolute flex flex-col overflow-hidden shadow-2xl ${tone === 'dark' ? 'bg-court-900 text-milk on-dark' : 'bg-milk text-graphite'} ${panel.cls}`}
            initial={panel.init}
            animate={panel.anim}
            exit={panel.init}
            transition={{ type: 'tween', ease: [0.16, 1, 0.3, 1], duration: 0.55 }}
          >
            {!hideHeader && (
              <div className="flex items-center justify-between gap-4 px-5 pt-5 pb-3 sm:px-7 sm:pt-6">
                <h2 id="sheet-title" className="text-[1.5rem] leading-tight">
                  {title}
                </h2>
                <button type="button" onClick={onClose} className={`icon-btn ${tone === 'dark' ? 'hover:bg-white/10' : 'hover:bg-milk-200'}`} aria-label="Close">
                  <Icon name="close" />
                </button>
              </div>
            )}
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
            {footer && <div className="border-t border-line px-5 py-4 sm:px-7">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
