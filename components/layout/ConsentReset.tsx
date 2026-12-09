'use client';
import { useI18n } from '../providers/I18n';

/** Re-opens the cookie banner so a visitor can change or withdraw consent. */
export function ConsentReset({ className = 'btn btn-outline' }: { className?: string }) {
  const { locale } = useI18n();
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event('ts:consent'))}>
      {locale === 'uk' ? 'Змінити налаштування cookie' : 'Change cookie settings'}
    </button>
  );
}
