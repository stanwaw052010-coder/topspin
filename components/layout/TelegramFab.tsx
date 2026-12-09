'use client';
import { useUI } from '@/store/ui';
import { useI18n } from '../providers/I18n';
import { Icon } from '../ui/Icon';

/** «Написати в Telegram» on every page (brief requirement). */
export function TelegramFab() {
  const { d } = useI18n();
  const hide = useUI((s) => s.cartOpen || s.searchOpen || s.menuOpen);
  return (
    <a
      href="https://t.me/topspin_ua"
      target="_blank"
      rel="noopener noreferrer"
      aria-label={d.nav.telegram}
      className={`group fixed right-4 z-40 flex h-14 items-center gap-0 overflow-hidden rounded-full bg-court pr-4 pl-4 text-milk shadow-[0_14px_34px_-12px_rgba(17,45,34,.7)] ring-1 ring-white/10 transition-all duration-500 ease-[var(--ease-out-expo)] hover:gap-2.5 hover:bg-court-800 sm:right-6 ${hide ? 'pointer-events-none translate-y-4 opacity-0' : ''}`}
      style={{ bottom: 'calc(var(--fab-offset, 0px) + max(1rem, env(safe-area-inset-bottom)) + 0.25rem)' }}
    >
      <Icon name="telegram" size={24} className="flex-none text-ball" />
      <span className="max-w-0 overflow-hidden text-[0.95rem] font-semibold whitespace-nowrap transition-[max-width] duration-500 ease-[var(--ease-out-expo)] group-hover:max-w-[14rem] group-focus-visible:max-w-[14rem]">
        {d.nav.telegram}
      </span>
    </a>
  );
}
