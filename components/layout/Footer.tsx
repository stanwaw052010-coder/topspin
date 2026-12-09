import Link from 'next/link';
import { Logo } from '../brand/Logo';
import { Icon } from '../ui/Icon';
import { Newsletter } from './Newsletter';
import { getDict } from '@/lib/i18n';
import { href } from '@/lib/i18n/config';
import { categoryMap, navCategories } from '@/lib/data/categories';
import type { Locale } from '@/lib/types';

export function Footer({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  const h = (p: string) => href(locale, p);
  const cols: { t: string; links: [string, string][] }[] = [
    { t: d.footer.catalog, links: [...navCategories.map((c) => [`/catalog/${c}`, categoryMap[c].name[locale]] as [string, string]), ['/promotions', d.nav.promotions], ['/catalog/gift', d.nav.gift]] },
    { t: d.footer.service, links: [['/stringing', d.nav.stringingShort], ['/stringing/book', d.nav.stringingCta], ['/racket-finder', d.nav.finder], ['/catalog/rackets?test=1', d.nav.testDrive], ['/clubs', d.nav.clubs]] },
    { t: d.footer.buyers, links: [['/delivery', d.nav.delivery], ['/returns', d.nav.returns], ['/faq', d.nav.faq], ['/account', d.nav.account], ['/favorites', d.nav.favorites], ['/compare', d.nav.compare]] },
    { t: d.footer.company, links: [['/about', d.nav.about], ['/contacts', d.nav.contacts], ['/blog', d.nav.blog], ['/brand', d.nav.brand]] },
  ];
  return (
    <footer className="on-dark relative overflow-hidden bg-graphite text-milk" aria-labelledby="footer-title">
      <h2 id="footer-title" className="sr-only">TOPSPIN</h2>
      <div className="container-x pt-16 pb-8 lg:pt-24">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="max-w-[24ch] font-display text-[2rem] leading-[1.05] font-bold tracking-[-0.035em] sm:text-[2.6rem]">
              {d.footer.statement}
            </p>
            <div className="mt-8 max-w-md">
              <Newsletter />
            </div>
            <div className="mt-10 grid gap-3 text-[1rem]">
              <a href="tel:+380671234567" className="flex items-center gap-3 font-semibold tabular hover:text-ball"><Icon name="phone" size={20} className="text-ball" />+380 67 123-45-67</a>
              <a href="mailto:hello@topspin.ua" className="flex items-center gap-3 hover:text-ball"><Icon name="mail" size={20} className="text-ball" />hello@topspin.ua</a>
              <Link href={h('/contacts')} className="flex items-center gap-3 hover:text-ball"><Icon name="pin" size={20} className="text-ball" />{d.footer.address}</Link>
              <p className="flex items-center gap-3 text-milk/85"><Icon name="clock" size={20} className="text-ball" />{d.footer.hours}</p>
            </div>
            <div className="mt-6 flex gap-2">
              <a href="https://t.me/topspin_ua" target="_blank" rel="noopener noreferrer" className="icon-btn bg-white/8 hover:bg-ball hover:text-graphite" aria-label="Telegram"><Icon name="telegram" /></a>
              <a href="https://instagram.com/topspin.ua" target="_blank" rel="noopener noreferrer" className="icon-btn bg-white/8 hover:bg-ball hover:text-graphite" aria-label="Instagram"><Icon name="instagram" /></a>
              <a href="viber://chat?number=%2B380671234567" className="icon-btn bg-white/8 hover:bg-ball hover:text-graphite" aria-label="Viber"><Icon name="viber" /></a>
            </div>
          </div>
          <nav className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4 lg:col-span-7" aria-label="Footer">
            {cols.map((c) => (
              <div key={c.t}>
                <p className="eyebrow text-milk/60">{c.t}</p>
                <ul className="mt-4 space-y-2.5">
                  {c.links.map(([p, l]) => (
                    <li key={p}>
                      <Link href={h(p)} className="link-u text-[0.98rem] text-milk/90 hover:text-milk">{l}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <Logo className="mt-16 h-auto w-full text-milk/[0.07] lg:mt-24" ballColor="rgba(215,242,74,.9)" seamColor="var(--color-graphite)" aria-hidden title="" />

        <div className="mt-8 flex flex-col gap-4 border-t border-white/10 pt-6 text-[0.9rem] text-milk/70 md:flex-row md:items-center md:justify-between">
          <p>{d.footer.rights}</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="flex items-center gap-2">
              {d.footer.payments}:
              {['Visa', 'Mastercard', 'Apple Pay', 'Google Pay'].map((p) => (
                <span key={p} className="rounded border border-white/20 px-1.5 py-0.5 text-[0.75rem] font-semibold text-milk/80">{p}</span>
              ))}
            </span>
            <Link href={h('/privacy')} className="hover:text-milk">{d.nav.privacy}</Link>
            <Link href={h('/terms')} className="hover:text-milk">{d.nav.terms}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
