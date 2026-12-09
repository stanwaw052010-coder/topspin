import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { getDict } from '@/lib/i18n';
import { href } from '@/lib/i18n/config';
import { alternates } from '@/lib/seo';
import { cards, getProducts } from '@/lib/server/catalog';
import { currentUser } from '@/lib/server/auth';
import { PageHero } from '@/components/content/PageHero';
import { LeadForm } from '@/components/forms/LeadForm';
import { Rail } from '@/components/product/Extras';
import { Icon, type IconName } from '@/components/ui/Icon';
import { COACH_DISCOUNT } from '@/lib/pricing';
import { CONTACTS } from '@/lib/contacts';
import type { Locale } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const uk = locale === 'uk';
  return {
    title: uk ? 'Клубам, школам і тренерам' : 'For clubs, schools and coaches',
    description: uk ? `Тренерські ціни −${COACH_DISCOUNT * 100}% на весь каталог, оплата за рахунком, м’ячі ящиками й перетяжка для команди.` : `Coach prices at −${COACH_DISCOUNT * 100}% across the catalogue, invoice payment, balls by the case and stringing for your squad.`,
    alternates: alternates(locale, '/clubs'),
  };
}

export default async function ClubsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const d = getDict(locale);
  const uk = locale === 'uk';
  const user = await currentUser();
  const pct = Math.round(COACH_DISCOUNT * 100);
  const balls = cards(getProducts().filter((p) => p.type === 'balls' || p.type === 'stage-balls').sort((a, b) => b.popularity - a.popularity).slice(0, 8), locale);

  const perks: { icon: IconName; t: string; d: string }[] = [
    { icon: 'percent', t: uk ? `−${pct}% на весь каталог` : `−${pct}% on everything`, d: uk ? 'Тренерські ціни видно одразу в каталозі після входу в акаунт. Діють разом із кешбеком.' : 'Coach prices show right in the catalogue once you’re signed in. They stack with cashback.' },
    { icon: 'strings', t: uk ? 'Перетяжка для команди' : 'Stringing for your squad', d: uk ? 'Приймаємо партії ракеток від клубу чи групи — домовимось про терміни й забір.' : 'We take batches of rackets from a club or group — we’ll agree on timing and pickup.' },
    { icon: 'doc', t: uk ? 'Оплата за рахунком' : 'Pay by invoice', d: uk ? 'Для юросіб і ФОП — рахунок і закривні документи.' : 'For companies and sole traders — invoice and closing documents.' },
    { icon: 'ball', t: uk ? 'М’ячі ящиками' : 'Balls by the case', d: uk ? 'Тренувальні та матчеві м’ячі, а також м’ячі для дитячих етапів (Stage 1–3).' : 'Training and match balls, plus junior stage balls (Stage 1–3).' },
    { icon: 'racket', t: uk ? 'Тест-ракетки для групи' : 'Demo rackets for groups', d: uk ? 'Привеземо кілька моделей на тренування, щоб учні спробували перед покупкою.' : 'We can bring a few models to practice so players can try before buying.' },
    { icon: 'chat', t: uk ? 'Окремий менеджер' : 'A dedicated manager', d: uk ? 'Один контакт для замовлень, перетяжки й рахунків — без черги в загальному чаті.' : 'One contact for orders, stringing and invoices — no waiting in the general chat.' },
  ];

  const steps = [
    { t: uk ? 'Зареєструйтеся' : 'Sign up', d: uk ? 'Створіть акаунт на сайті — це хвилина.' : 'Create an account on the site — it takes a minute.' },
    { t: uk ? 'Подайте заявку' : 'Apply', d: uk ? 'У кабінеті, розділ «Профіль», або формою нижче.' : 'In your account under “Profile”, or with the form below.' },
    { t: uk ? 'Отримайте ціни' : 'Get your prices', d: uk ? 'Менеджер перевірить дані, і тренерські ціни ввімкнуться в акаунті.' : 'A manager checks the details and coach prices switch on in your account.' },
  ];

  return (
    <>
      <PageHero
        crumbs={[{ name: d.common.home, url: href(locale, '/') }, { name: d.nav.clubs, url: href(locale, '/clubs') }]}
        eyebrow={d.nav.clubs}
        title={uk ? 'Для тих, хто вчить грати' : 'For those who teach the game'}
        lead={uk ? 'Двоє з нашої команди — тренери, тож ми знаємо, що потрібно клубу: м’ячі, які не закінчуються, ракетки для учнів і перетяжка без черги.' : 'Two of our team are coaches, so we know what a club needs: balls that never run out, rackets for students and stringing without the queue.'}
        aside={
          <div className="relative overflow-hidden rounded-[1.1rem] bg-ball p-7 text-graphite sm:p-9">
            <p className="font-display text-[5.5rem] leading-[0.85] font-bold tracking-[-0.06em] tabular sm:text-[7rem]">−{pct}%</p>
            <p className="relative z-10 mt-4 max-w-[14rem] text-[1.15rem] font-semibold sm:max-w-[16rem]">{uk ? 'тренерська ціна на ракетки, струни, м’ячі, взуття й одяг' : 'coach price on rackets, strings, balls, shoes and apparel'}</p>
            <Image src="/img/art/clubs-box.webp" alt="" width={260} height={260} className="pointer-events-none absolute -right-10 -bottom-10 w-[55%] rotate-[-12deg] opacity-90 sm:w-[46%]" />
          </div>
        }
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#apply" className="btn btn-primary btn-lg">{uk ? 'Подати заявку' : 'Apply'}</a>
          <a href={CONTACTS.telegram} target="_blank" rel="noopener noreferrer" className="btn btn-ghost-light btn-lg"><Icon name="telegram" size={18} /> Telegram</a>
        </div>
      </PageHero>

      <section className="container-x py-20 lg:py-28" aria-labelledby="perks-title">
        <h2 id="perks-title" className="max-w-3xl text-h1" data-reveal-lines>{uk ? 'Що отримує клуб або тренер' : 'What a club or coach gets'}</h2>
        <ul className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-[1rem] bg-line sm:grid-cols-2 lg:grid-cols-3">
          {perks.map((p, i) => (
            <li key={p.t} className="bg-milk p-7 sm:p-9" data-reveal style={{ ['--d' as string]: (i % 3) * 80 }}>
              <span className="grid size-12 place-items-center rounded-full bg-court text-ball"><Icon name={p.icon} size={22} /></span>
              <h3 className="mt-6 text-h3">{p.t}</h3>
              <p className="mt-2 text-[1.05rem] text-graphite/80">{p.d}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-graphite py-20 text-milk lg:py-28" aria-labelledby="how-title">
        <div className="container-x">
          <h2 id="how-title" className="text-h1" data-reveal-lines>{uk ? 'Як підключитися' : 'How to join'}</h2>
          <ol className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.t} className="border-t border-white/20 pt-6" data-reveal style={{ ['--d' as string]: i * 90 }}>
                <span className="font-display text-[3.5rem] leading-none font-bold text-ball tabular">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-5 text-h3">{s.t}</h3>
                <p className="mt-2 text-[1.08rem] text-milk/80">{s.d}</p>
              </li>
            ))}
          </ol>
          <div className="mt-12 flex flex-wrap gap-3">
            {user ? (
              user.role === 'coach' ? (
                <p className="inline-flex items-center gap-2 rounded-full bg-ball px-4 py-2 font-semibold text-graphite"><Icon name="check" size={18} />{uk ? 'Тренерські ціни вже активні у вашому акаунті' : 'Coach prices are already active on your account'}</p>
              ) : (
                <Link href={href(locale, '/account?tab=profile')} className="btn btn-primary">{uk ? 'Подати заявку в кабінеті' : 'Apply in your account'}</Link>
              )
            ) : (
              <Link href={href(locale, '/account?next=/account?tab=profile')} className="btn btn-primary">{uk ? 'Створити акаунт' : 'Create an account'}</Link>
            )}
          </div>
        </div>
      </section>

      <div className="container-x py-20 lg:py-28">
        <Rail items={balls} title={uk ? 'М’ячі, які беруть клуби' : 'Balls clubs order'} />
      </div>

      <section id="apply" className="scroll-mt-24 bg-court py-20 text-milk lg:py-28" aria-labelledby="apply-title">
        <div className="container-x grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 id="apply-title" className="text-h1" data-reveal-lines>{uk ? 'Заявка від клубу чи тренера' : 'Club or coach application'}</h2>
            <p className="mt-5 max-w-md text-[1.15rem] text-milk/85">{uk ? 'Розкажіть, скільки у вас учнів і що потрібно. Менеджер відповість протягом робочого дня й запропонує умови.' : 'Tell us how many players you have and what you need. A manager will reply within a working day with terms.'}</p>
            <p className="mt-8 text-[1.05rem]">{uk ? 'Або одразу:' : 'Or straight away:'} <a href={CONTACTS.phoneHref} className="link-u font-semibold">{CONTACTS.phone}</a> · <a href={`mailto:${CONTACTS.email}`} className="link-u font-semibold">{CONTACTS.email}</a></p>
          </div>
          <div className="lg:col-span-7">
            <LeadForm
              kind="club"
              company={d.forms.company}
              city
              tone="dark"
              extra={[{ name: 'players', label: uk ? 'Скільки гравців' : 'How many players', type: 'select', options: ['1–10', '10–30', '30–60', '60+'].map((v) => ({ value: v, label: v })) }]}
              messageLabel={uk ? 'Що потрібно клубу?' : 'What does your club need?'}
              submitLabel={uk ? 'Надіслати заявку' : 'Send application'}
            />
          </div>
        </div>
      </section>
    </>
  );
}
