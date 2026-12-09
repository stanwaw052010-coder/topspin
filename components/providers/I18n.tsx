'use client';
import { createContext, useContext } from 'react';
import NextLink from 'next/link';
import type { ComponentProps } from 'react';
import type { Dict } from '@/lib/i18n';
import type { Locale } from '@/lib/types';
import { href as h } from '@/lib/i18n/config';

const Ctx = createContext<{ locale: Locale; d: Dict } | null>(null);

export function I18nProvider({ locale, dict, children }: { locale: Locale; dict: Dict; children: React.ReactNode }) {
  return <Ctx.Provider value={{ locale, d: dict }}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useI18n outside provider');
  return { ...v, href: (p: string) => h(v.locale, p) };
}

/** Locale-aware link for client components */
export function LLink({ href, ...rest }: Omit<ComponentProps<typeof NextLink>, 'href'> & { href: string }) {
  const { locale } = useI18n();
  const external = /^(https?:|mailto:|tel:)/.test(href);
  return <NextLink href={external ? href : h(locale, href)} {...rest} />;
}
