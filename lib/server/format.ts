import 'server-only';
import { nextFreeSlot, kyivNow, addDays } from './bookings';
import type { Locale } from '../types';

export function nextSlotLabel(locale: Locale) {
  const s = nextFreeSlot();
  if (!s) return undefined;
  const today = kyivNow().date;
  const day =
    s.date === today
      ? locale === 'uk' ? 'сьогодні' : 'today'
      : s.date === addDays(today, 1)
        ? locale === 'uk' ? 'завтра' : 'tomorrow'
        : new Date(`${s.date}T12:00:00Z`).toLocaleDateString(locale === 'uk' ? 'uk-UA' : 'en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
  return `${day} ${locale === 'uk' ? 'о' : 'at'} ${s.time}`;
}
