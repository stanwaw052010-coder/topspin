'use client';
import { useState } from 'react';
import { useI18n } from '../providers/I18n';
import { useUI } from '@/store/ui';
import { Icon } from '../ui/Icon';

/** Share an article: Telegram, native share sheet (mobile), copy link. */
export function Share({ title }: { title: string }) {
  const { locale } = useI18n();
  const toast = useUI((s) => s.toast);
  const [copied, setCopied] = useState(false);
  const uk = locale === 'uk';
  const url = () => window.location.href.split('#')[0];
  const btn = 'grid size-11 place-items-center rounded-full border border-line bg-white transition-colors hover:border-graphite';
  return (
    <div className="flex items-center gap-2">
      <button type="button" className={btn} aria-label={uk ? 'Поділитися в Telegram' : 'Share to Telegram'} onClick={() => window.open(`https://t.me/share/url?url=${encodeURIComponent(url())}&text=${encodeURIComponent(title)}`, '_blank', 'noopener')}>
        <Icon name="telegram" size={18} />
      </button>
      <button
        type="button"
        className={btn}
        aria-label={uk ? 'Скопіювати посилання' : 'Copy link'}
        onClick={async () => {
          const u = url();
          if (navigator.share && window.matchMedia('(hover: none)').matches) {
            try { await navigator.share({ title, url: u }); return; } catch { /* dismissed */ return; }
          }
          try {
            await navigator.clipboard.writeText(u);
            setCopied(true);
            toast({ text: uk ? 'Посилання скопійовано' : 'Link copied', tone: 'success' });
            setTimeout(() => setCopied(false), 2000);
          } catch {
            toast({ text: u });
          }
        }}
      >
        <Icon name={copied ? 'check' : 'external'} size={18} />
      </button>
    </div>
  );
}
