import type { Locale } from '../types';

export const locales: Locale[] = ['uk', 'en'];
export const defaultLocale: Locale = 'uk';
export const isLocale = (v: string): v is Locale => (locales as string[]).includes(v);

/** Build a localized href. Ukrainian is served without prefix. */
export function href(locale: Locale, path: string = '/') {
  const p = path.startsWith('/') ? path : `/${path}`;
  if (locale === 'uk') return p;
  return p === '/' ? '/en' : `/en${p}`;
}

/** strip locale prefix from a pathname */
export function stripLocale(pathname: string) {
  if (pathname === '/en') return '/';
  if (pathname.startsWith('/en/')) return pathname.slice(3);
  return pathname;
}

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://topspin.ua';
export const htmlLang: Record<Locale, string> = { uk: 'uk', en: 'en' };
export const ogLocale: Record<Locale, string> = { uk: 'uk_UA', en: 'en_US' };
