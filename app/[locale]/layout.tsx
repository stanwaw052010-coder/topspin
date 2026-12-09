import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { Inter, Inter_Tight, Literata } from 'next/font/google';
import '../globals.css';
import { isLocale, locales, SITE_URL, htmlLang, ogLocale } from '@/lib/i18n/config';
import { getDict } from '@/lib/i18n';
import { I18nProvider } from '@/components/providers/I18n';
import { ClientRoot } from '@/components/providers/ClientRoot';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { SearchOverlay } from '@/components/layout/SearchOverlay';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { TelegramFab } from '@/components/layout/TelegramFab';
import { Consent } from '@/components/layout/Consent';
import { Toaster } from '@/components/ui/Toaster';
import { buildMenu } from '@/lib/server/menu';
import type { Locale } from '@/lib/types';

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'], variable: '--font-inter-tight', display: 'swap', weight: ['500', '600', '700', '800'] });
const inter = Inter({ subsets: ['latin', 'cyrillic'], variable: '--font-inter', display: 'swap' });
const literata = Literata({ subsets: ['latin', 'cyrillic'], variable: '--font-literata', display: 'swap', style: ['italic'], weight: ['500'] });

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: '#1E4D3A',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = getDict(locale);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: d.meta.title, template: `%s${d.meta.titleSuffix}` },
    description: d.meta.description,
    applicationName: 'TOPSPIN',
    openGraph: { type: 'website', siteName: 'TOPSPIN', locale: ogLocale[locale], title: d.meta.title, description: d.meta.description, images: [{ url: '/og.png', width: 1200, height: 630, alt: 'TOPSPIN' }] },
    twitter: { card: 'summary_large_image' },
    formatDetection: { telephone: false },
    ...(process.env.META_DOMAIN_VERIFICATION ? { other: { 'facebook-domain-verification': process.env.META_DOMAIN_VERIFICATION } } : {}),
  };
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const d = getDict(locale);
  const menu = buildMenu(locale);
  return (
    <html lang={htmlLang[locale]} className={`${interTight.variable} ${inter.variable} ${literata.variable}`} suppressHydrationWarning>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-ball focus:px-4 focus:py-3 focus:font-semibold focus:text-graphite">
          {d.common.skip}
        </a>
        <I18nProvider locale={locale} dict={d}>
          <Header menu={menu} />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer locale={locale} />
          <SearchOverlay />
          <CartDrawer />
          <TelegramFab />
          <Toaster />
          <Consent />
          <ClientRoot />
        </I18nProvider>
      </body>
    </html>
  );
}
