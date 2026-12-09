import type { Locale } from '../types';
import { uk, type Dict } from './uk';
import { en } from './en';

const dicts: Record<Locale, Dict> = { uk, en };
export const getDict = (locale: Locale): Dict => dicts[locale] ?? uk;
export type { Dict };

/** simple {var} interpolation */
export function fmt(str: string, vars: Record<string, string | number> = {}) {
  return str.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : `{${k}}`));
}

export function money(n: number, locale: Locale = 'uk') {
  const s = Math.round(n).toLocaleString(locale === 'uk' ? 'uk-UA' : 'en-US').replace(/,/g, locale === 'uk' ? ' ' : ',');
  return `${s} ₴`;
}

export function plural(n: number, locale: Locale, forms: { uk: [string, string, string]; en: [string, string] }) {
  if (locale === 'en') return n === 1 ? forms.en[0] : forms.en[1];
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return forms.uk[0];
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return forms.uk[1];
  return forms.uk[2];
}

export function dateFmt(iso: string, locale: Locale, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }) {
  return new Date(iso).toLocaleDateString(locale === 'uk' ? 'uk-UA' : 'en-GB', opts);
}
