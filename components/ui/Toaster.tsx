'use client';
import { AnimatePresence, motion } from 'motion/react';
import { useUI } from '@/store/ui';
import { Icon } from './Icon';
import { LLink } from '../providers/I18n';

export function Toaster() {
  const toasts = useUI((s) => s.toasts);
  const dismiss = useUI((s) => s.dismiss);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-[90] flex flex-col items-center gap-2 px-4 sm:bottom-6 sm:left-auto sm:right-6 sm:items-end" aria-live="polite" role="status">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96, transition: { duration: 0.2 } }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="pointer-events-auto flex w-full max-w-[26rem] items-center gap-3 rounded-xl bg-graphite py-3 pr-2 pl-4 text-milk shadow-[0_18px_50px_-20px_rgba(0,0,0,.6)]"
          >
            <span className={`grid size-7 flex-none place-items-center rounded-full ${t.tone === 'error' ? 'bg-clay text-white' : 'bg-ball text-graphite'}`}>
              <Icon name={t.tone === 'error' ? 'info' : 'check'} size={16} strokeWidth={2.2} />
            </span>
            <p className="min-w-0 flex-1 text-[0.95rem] leading-snug font-medium">{t.text}</p>
            {t.action && (
              <button type="button" className="rounded-lg px-3 py-2 text-[0.9rem] font-semibold text-ball hover:bg-white/10" onClick={() => { t.action!.run(); dismiss(t.id); }}>
                {t.action.label}
              </button>
            )}
            {t.href && (
              <LLink href={t.href.to} className="rounded-lg px-3 py-2 text-[0.9rem] font-semibold whitespace-nowrap text-ball hover:bg-white/10" onClick={() => dismiss(t.id)}>
                {t.href.label}
              </LLink>
            )}
            <button type="button" className="icon-btn size-9 text-milk/70 hover:bg-white/10 hover:text-milk" aria-label="Close" onClick={() => dismiss(t.id)}>
              <Icon name="close" size={18} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
