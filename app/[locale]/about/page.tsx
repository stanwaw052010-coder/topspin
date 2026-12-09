import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { getDict } from '@/lib/i18n';
import { href } from '@/lib/i18n/config';
import { alternates } from '@/lib/seo';
import { PageHero } from '@/components/content/PageHero';
import { ShowroomMap } from '@/components/home/ShowroomMap';
import { Icon } from '@/components/ui/Icon';
import type { Locale } from '@/lib/types';

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const uk = locale === 'uk';
  return {
    title: uk ? 'Про TOPSPIN — тенісний магазин і майстерня в Києві' : 'About TOPSPIN — tennis shop and stringing workshop in Kyiv',
    description: uk ? 'З 2019 року підбираємо ракетки й перетягуємо струни для 1 500+ гравців. Троє верстатів, двоє тренерів у команді, шоурум на Антоновича, 48.' : 'Since 2019 we’ve matched rackets and strung them for 1,500+ players. Three machines, two coaches on the team, a showroom at 48 Antonovycha St.',
    alternates: alternates(locale, '/about'),
  };
}

export default async function AboutPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const d = getDict(locale);
  const uk = locale === 'uk';
  // facts from the brief only; extend in the admin once the team confirms its own history
  const timeline = uk
    ? [
        { y: '2019', t: 'Почали з майстерні', d: 'Перетягували ракетки при тенісному клубі — і досі робимо це щодня самі.' },
        { y: uk ? 'Сьогодні' : 'Today', t: 'Магазин, майстерня й онлайн', d: 'Шоурум на Антоновича, 48, три професійні верстати, п’ятеро людей у команді та доставка по всій Україні.' },
        { y: '1 500+', t: 'Постійних гравців', d: 'Від дітей, які тільки беруть ракетку, до тих, хто грає турніри щотижня.' },
      ]
    : [
        { y: '2019', t: 'It started with a workshop', d: 'We strung rackets at a tennis club — and still do it ourselves every day.' },
        { y: 'Today', t: 'Shop, workshop and online', d: 'A showroom at 48 Antonovycha St, three pro stringing machines, a team of five and delivery across Ukraine.' },
        { y: '1,500+', t: 'Regular players', d: 'From kids picking up a racket for the first time to weekly tournament players.' },
      ];
  const stats = [
    { v: '2019', l: uk ? 'рік заснування' : 'founded' },
    { v: '1 500+', l: uk ? 'постійних клієнтів' : 'regular customers' },
    { v: '3', l: uk ? 'професійні верстати' : 'pro stringing machines' },
    { v: '5', l: uk ? 'людей у команді, двоє — тренери' : 'people on the team, two are coaches' },
  ];
  const values = uk
    ? [
        { icon: 'medal', t: 'Радимо як гравці', d: 'Ми граємо самі й підбираємо ракетку під вашу гру, а не під план продажів. Іноді радимо не купувати нову — а просто змінити струну.' },
        { icon: 'shield', t: 'Лише оригінал', d: 'Працюємо з офіційними дистриб’юторами Wilson, Babolat, Head, Yonex, Tecnifibre та інших. Гарантія виробника на кожну ракетку.' },
        { icon: 'wrench', t: 'Майстерня в серці магазину', d: 'Перетяжка — те, з чого ми почали. Електронний контроль натягу, точність ±0,1 кг і стрингери, які знають, як це відчувається на корті.' },
        { icon: 'users', t: 'Для всієї родини', d: 'Від першої ракетки для п’ятирічки до турнірної рами — і поради, як не переплатити на кожному етапі.' },
      ]
    : [
        { icon: 'medal', t: 'Advice from players', d: 'We play ourselves and match rackets to your game, not to a sales target. Sometimes we suggest not buying a new one — just changing the string.' },
        { icon: 'shield', t: 'Only genuine gear', d: 'We work with official distributors of Wilson, Babolat, Head, Yonex, Tecnifibre and others. Manufacturer warranty on every racket.' },
        { icon: 'wrench', t: 'A workshop at the heart of the shop', d: 'Stringing is where we started. Electronic tension control, ±0.1 kg accuracy and stringers who know how it feels on court.' },
        { icon: 'users', t: 'For the whole family', d: 'From a five-year-old’s first racket to a tournament frame — and advice on not overpaying at every stage.' },
      ];
  const team = [
    { k: 'maksym' as const, d: uk ? 'Тренер і стрингер. Відповідає за майстерню й підбір ракеток для дорослих.' : 'Coach and stringer. Runs the workshop and racket fitting for adults.' },
    { k: 'olena' as const, d: uk ? 'Тренерка дитячої групи. Підкаже правильну довжину ракетки й м’яч для кожного етапу.' : 'Junior group coach. Advises on the right racket length and ball for every stage.' },
  ];

  return (
    <>
      <PageHero
        crumbs={[{ name: d.common.home, url: href(locale, '/') }, { name: d.nav.about, url: href(locale, '/about') }]}
        eyebrow={uk ? 'Про нас' : 'About us'}
        title={d.footer.statement}
        lead={uk ? 'TOPSPIN — тенісний магазин і майстерня в Києві. Ми почали з одного верстата для перетяжки у 2019 році й досі щодня натягуємо струни самі.' : 'TOPSPIN is a tennis shop and stringing workshop in Kyiv. We started with one stringing machine in 2019 and still string every racket ourselves.'}
      />

      <section className="container-x py-16 lg:py-24" aria-label={uk ? 'Цифри' : 'Numbers'}>
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[1rem] bg-line lg:grid-cols-4">
          {stats.map((s, i) => (
            <div key={i} className="flex flex-col-reverse bg-paper p-5 sm:p-8" data-reveal style={{ ['--d' as string]: i * 80 }}>
              <dt className="mt-2 text-[1.02rem] text-ink-soft">{s.l}</dt>
              <dd className="font-display text-[2.6rem] leading-none font-bold tracking-[-0.04em] tabular sm:text-[4rem]">{s.v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="container-x grid grid-cols-1 gap-10 pb-20 lg:grid-cols-12 lg:pb-28" aria-labelledby="story-title">
        <div className="lg:col-span-5">
          <h2 id="story-title" className="text-h1" data-reveal-lines>{uk ? 'Як ми росли' : 'How we grew'}</h2>
          <div className="relative mt-10 aspect-[4/5] overflow-hidden rounded-[1rem] bg-court">
            <span className="strings-bg absolute inset-0 opacity-60" aria-hidden />
            <Image src="/img/art/grip-macro.webp" alt={uk ? 'Обмотка ручки ракетки крупним планом' : 'Close-up of a racket grip'} fill sizes="(min-width:1024px) 38vw, 92vw" className="parallax-y-slow scale-110 object-cover" />
          </div>
        </div>
        <ol className="relative border-l-2 border-line pl-8 lg:col-span-6 lg:col-start-7 lg:mt-24">
          {timeline.map((t, i) => (
            <li key={t.y} className="relative pb-12 last:pb-0" data-reveal style={{ ['--d' as string]: i * 90 }}>
              <span className="absolute top-2 -left-[2.6rem] size-4 rounded-full bg-ball ring-4 ring-milk" aria-hidden />
              <p className="font-display text-[2.6rem] leading-none font-bold tracking-[-0.05em] text-court tabular sm:text-[3rem]">{t.y}</p>
              <h3 className="mt-3 text-h3">{t.t}</h3>
              <p className="mt-2 max-w-xl text-[1.08rem] text-graphite/80">{t.d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-graphite text-milk" aria-labelledby="values-title">
        <div className="container-x py-20 lg:py-28">
          <h2 id="values-title" className="max-w-3xl text-h1" data-reveal-lines>{uk ? 'Що для нас важливо' : 'What matters to us'}</h2>
          <ul className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-[1rem] bg-white/12 md:grid-cols-2">
            {values.map((v, i) => (
              <li key={v.t} className="bg-graphite p-6 sm:p-9" data-reveal style={{ ['--d' as string]: (i % 2) * 90 }}>
                <span className="grid size-12 place-items-center rounded-full bg-ball text-graphite"><Icon name={v.icon as 'medal'} size={22} /></span>
                <h3 className="mt-6 text-h3">{v.t}</h3>
                <p className="mt-3 max-w-lg text-[1.08rem] text-milk/80">{v.d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-x py-20 lg:py-28" aria-labelledby="team-title">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="team-title" className="text-h1" data-reveal-lines>{uk ? 'Команда' : 'The team'}</h2>
          <p className="max-w-md text-[1.08rem] text-graphite/80">{uk ? 'Нас п’ятеро, двоє — тренери. Відповідаємо в Telegram швидше, ніж ви встигнете зашнурувати кросівки.' : 'There are five of us, two are coaches. We reply on Telegram faster than you can lace your shoes.'}</p>
        </div>
        <ul className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
          {team.map((m, i) => (
            <li key={m.k} className="flex items-start gap-5 rounded-[1rem] bg-paper p-6 sm:p-8" data-reveal style={{ ['--d' as string]: i * 90 }}>
              <span className="grid size-20 flex-none place-items-center rounded-full bg-court font-display text-[2rem] font-bold text-ball">{d.coaches[m.k].name.slice(0, 1)}</span>
              <span>
                <span className="block text-h3">{d.coaches[m.k].name}</span>
                <span className="mt-0.5 block font-semibold text-court">{d.coaches[m.k].role}</span>
                <span className="mt-3 block text-[1.05rem] text-graphite/80">{m.d}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-x pb-20 lg:pb-28" aria-labelledby="visit-title">
        <div className="grid grid-cols-1 gap-4 overflow-hidden rounded-[1.1rem] bg-court text-milk lg:grid-cols-12">
          <div className="p-6 sm:p-10 lg:col-span-5">
            <h2 id="visit-title" className="text-h1">{d.home.showroomTitle}</h2>
            <p className="mt-4 text-[1.1rem] text-milk/85">{d.home.showroomLead}</p>
            <p className="mt-8 flex items-center gap-3 text-[1.1rem] font-semibold"><Icon name="pin" className="text-ball" />{d.footer.address}</p>
            <p className="mt-2 flex items-center gap-3 text-[1.1rem]"><Icon name="clock" className="text-ball" />{d.footer.hours}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={href(locale, '/contacts')} className="btn btn-primary">{d.nav.contacts}</Link>
              <Link href={href(locale, '/racket-finder')} className="btn btn-ghost-light">{d.nav.finder}</Link>
            </div>
          </div>
          <div className="min-h-[22rem] lg:col-span-7"><ShowroomMap /></div>
        </div>
      </section>
    </>
  );
}
