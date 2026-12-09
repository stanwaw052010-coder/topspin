import type { Metadata } from 'next';
import { getDict } from '@/lib/i18n';
import { href } from '@/lib/i18n/config';
import { alternates } from '@/lib/seo';
import { faq, faqGroups } from '@/lib/content/faq';
import { PageHero } from '@/components/content/PageHero';
import { FaqExplorer } from '@/components/content/FaqExplorer';
import { Icon } from '@/components/ui/Icon';
import { CONTACTS } from '@/lib/contacts';
import type { Locale } from '@/lib/types';

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const uk = locale === 'uk';
  return {
    title: uk ? 'Питання та відповіді' : 'FAQ',
    description: uk ? 'Вибір ракетки, перетяжка, доставка, оплата, повернення й бонуси — відповіді на часті питання покупців TOPSPIN.' : 'Rackets, stringing, delivery, payment, returns and bonuses — answers to common questions from TOPSPIN customers.',
    alternates: alternates(locale, '/faq'),
  };
}

export default async function FaqPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const d = getDict(locale);
  const uk = locale === 'uk';
  const groups = faqGroups.map((g) => ({ id: g.id, title: g.title[locale], items: faq[g.id] }));
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: groups.flatMap((g) => g.items).map((f) => ({ '@type': 'Question', name: f.q[locale], acceptedAnswer: { '@type': 'Answer', text: f.a[locale] } })),
  };
  return (
    <>
      <PageHero
        crumbs={[{ name: d.common.home, url: href(locale, '/') }, { name: d.nav.faq, url: href(locale, '/faq') }]}
        eyebrow={uk ? 'Допомога' : 'Help'}
        title={d.nav.faq}
        lead={uk ? 'Зібрали відповіді на те, що нас питають найчастіше. Не знайшли свого — напишіть, відповімо людською мовою.' : 'Answers to what we’re asked most often. Can’t find yours? Message us — we’ll answer in plain language.'}
        aside={
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
            <a href={CONTACTS.telegram} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 rounded-[0.9rem] bg-ball p-5 text-graphite transition-transform hover:-translate-y-0.5">
              <Icon name="telegram" size={26} /><span><span className="block font-semibold">Telegram</span><span className="text-[0.95rem]">{CONTACTS.telegramHandle}</span></span>
            </a>
            <a href={CONTACTS.phoneHref} className="flex items-center gap-4 rounded-[0.9rem] bg-white/10 p-5 transition-colors hover:bg-white/15">
              <Icon name="phone" size={26} className="text-ball" /><span><span className="block font-semibold">{CONTACTS.phone}</span><span className="text-[0.95rem] text-milk/80">{d.footer.hours}</span></span>
            </a>
          </div>
        }
      />
      <section className="container-x py-14 lg:py-20">
        <FaqExplorer groups={groups} />
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
