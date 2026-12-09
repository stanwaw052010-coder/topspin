import type { Metadata } from 'next';
import Image from 'next/image';
import { getDict } from '@/lib/i18n';
import { href } from '@/lib/i18n/config';
import { alternates } from '@/lib/seo';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Logo, BallMark } from '@/components/brand/Logo';
import { Icon, iconNames } from '@/components/ui/Icon';
import type { Locale } from '@/lib/types';

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === 'uk' ? 'Брендбук' : 'Brand guide',
    description: locale === 'uk' ? 'Міні-брендбук TOPSPIN: логотип, кольори, шрифти, компоненти й тон.' : 'TOPSPIN mini brand guide: logo, colours, type, components and voice.',
    alternates: alternates(locale, '/brand'),
    robots: { index: false, follow: true },
  };
}

/* WCAG 2.x relative-luminance contrast, computed rather than claimed */
function lum(hex: string) {
  const c = hex.replace('#', '').match(/../g)!.map((x) => parseInt(x, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function contrast(a: string, b: string) {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}
const rgb = (hex: string) => hex.replace('#', '').match(/../g)!.map((x) => parseInt(x, 16)).join(' ');

const C = { court: '#1E4D3A', milk: '#F5F3EC', graphite: '#1C1F1E', ball: '#D7F24A', clay: '#C8653A' };

function Section({ n, id, title, lead, children, dark = false }: { n: string; id: string; title: string; lead?: string; children: React.ReactNode; dark?: boolean }) {
  return (
    <section id={id} className={`scroll-mt-24 py-20 lg:py-28 ${dark ? 'bg-graphite text-milk' : ''}`} aria-labelledby={`${id}-t`}>
      <div className="container-x">
        <div className="grid grid-cols-1 gap-6 border-t pt-8 lg:grid-cols-12" style={{ borderColor: dark ? 'rgba(245,243,236,.18)' : 'var(--color-line)' }}>
          <p className={`font-display text-[1.1rem] font-bold tabular lg:col-span-2 ${dark ? 'text-ball' : 'text-court'}`}>{n}</p>
          <div className="lg:col-span-10">
            <h2 id={`${id}-t`} className="text-h1" data-reveal-lines>{title}</h2>
            {lead && <p className={`mt-5 max-w-2xl text-[1.15rem] leading-relaxed ${dark ? 'text-milk/80' : 'text-graphite/80'}`}>{lead}</p>}
          </div>
        </div>
        <div className="mt-12">{children}</div>
      </div>
    </section>
  );
}

export default async function BrandPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const d = getDict(locale);
  const uk = locale === 'uk';

  const palette = [
    { k: 'court', hex: C.court, name: uk ? 'Корт' : 'Court', role: uk ? 'Основний. Шапка, секції, кнопки дії на світлому.' : 'Primary. Header, sections, action buttons on light.', share: 30, fg: C.milk },
    { k: 'milk', hex: C.milk, name: uk ? 'Молоко' : 'Milk', role: uk ? 'Фон сторінок. Тепліший за білий — менше втомлює очі.' : 'Page background. Warmer than white, easier on the eyes.', share: 45, fg: C.graphite },
    { k: 'graphite', hex: C.graphite, name: uk ? 'Графіт' : 'Graphite', role: uk ? 'Текст, підвал, контрастні блоки. Не для всього сайту.' : 'Text, footer, contrast blocks. Never the whole site.', share: 15, fg: C.milk },
    { k: 'ball', hex: C.ball, name: uk ? 'М’яч' : 'Ball', role: uk ? 'Головні кнопки, «Новинка», акценти. Лише на темному або з графітовим текстом.' : 'Main buttons, “New”, highlights. Only on dark or with graphite text.', share: 7, fg: C.graphite },
    { k: 'clay', hex: C.clay, name: uk ? 'Ґрунт' : 'Clay', role: uk ? 'Дозовано: знижки, ціни зі знижкою, попередження.' : 'Sparingly: sales, discounted prices, warnings.', share: 3, fg: '#FFFFFF' },
  ];
  const pairs: [string, string, string][] = [
    [C.graphite, C.milk, uk ? 'Текст на молоці' : 'Text on milk'],
    [C.milk, C.court, uk ? 'Текст на корті' : 'Text on court'],
    [C.graphite, C.ball, uk ? 'Кнопка «М’яч»' : 'Ball button'],
    [C.ball, C.court, uk ? 'Акцент на корті' : 'Accent on court'],
    [C.ball, C.graphite, uk ? 'Акцент на графіті' : 'Accent on graphite'],
    ['#FFFFFF', '#A04A23', uk ? 'Бейдж знижки' : 'Sale badge'],
  ];
  const banned = uk ? ['Рожевий', 'Фіолетовий', 'Кислотний неон', 'Синій як основний', 'Повністю чорний сайт'] : ['Pink', 'Purple', 'Acid neon', 'Blue as primary', 'An all-black site'];
  const type = [
    { name: 'Inter Tight', use: uk ? 'Заголовки, ціни, цифри' : 'Headlines, prices, numbers', cls: 'font-display font-bold tracking-[-0.04em]', sample: uk ? 'Гра починається з ракетки' : 'The game starts with the racket', weights: '500 · 600 · 700 · 800' },
    { name: 'Inter', use: uk ? 'Основний текст, інтерфейс, форми' : 'Body copy, interface, forms', cls: 'font-sans', sample: uk ? 'Натягнемо за 24 години, а першу перетяжку з ракеткою зробимо безкоштовно.' : 'Strung within 24 hours, and the first stringing with a racket is free.', weights: '400 · 500 · 600' },
    { name: 'Literata Italic', use: uk ? 'Цитати тренерів, рідкісні акценти' : 'Coach quotes, rare accents', cls: 'font-serif italic', sample: uk ? '«Ніколи не грайте в бігових кросівках.»' : '“Never play in running shoes.”', weights: '500 italic' },
  ];
  const scale = [
    { t: 'Display', cls: 'text-display', size: '44–140 px' },
    { t: 'H1', cls: 'text-h1', size: '36–80 px' },
    { t: 'H2', cls: 'text-h2', size: '30–60 px' },
    { t: 'H3', cls: 'text-h3', size: '22–32 px' },
    { t: uk ? 'Текст' : 'Body', cls: 'text-[1.075rem]', size: '17 px' },
    { t: uk ? 'Мінімум' : 'Minimum', cls: 'text-[0.9rem]', size: '14–15 px' },
  ];
  const voice = [
    { yes: uk ? 'Ця рама важка для першого року — візьміть 285 г, руці буде легше.' : 'This frame is heavy for year one — take 285 g, your arm will thank you.', no: uk ? 'Топова новинка сезону для справжніх профі!!!' : 'The hottest pro drop of the season!!!' },
    { yes: uk ? 'Перетяжку не повертаємо: струна вже натягнута під вас.' : 'We can’t take back stringing: it was strung for you.', no: uk ? 'Повернення неможливе згідно з п. 4.2.1 Правил.' : 'Returns are not possible under clause 4.2.1.' },
    { yes: uk ? 'Напишіть нам у Telegram — підкажемо з вибором.' : 'Message us on Telegram — we’ll help you choose.', no: uk ? 'Ваш запит дуже важливий для нас.' : 'Your request is very important to us.' },
  ];
  const tile = 'relative grid aspect-[16/10] place-items-center overflow-hidden rounded-[1rem]';

  return (
    <>
      <section className="relative overflow-hidden bg-court text-milk">
        <span className="strings-bg absolute inset-0 opacity-50" aria-hidden />
        <div className="container-x relative pt-6 pb-16 lg:pt-8 lg:pb-24">
          <Breadcrumbs tone="dark" items={[{ name: d.common.home, url: href(locale, '/') }, { name: uk ? 'Брендбук' : 'Brand guide', url: href(locale, '/brand') }]} />
          <h1 className="eyebrow mt-14 text-ball">{uk ? 'Міні-брендбук TOPSPIN · версія 1.0' : 'TOPSPIN mini brand guide · v1.0'}</h1>
          <Logo className="mt-8 w-full max-w-[56rem] text-milk" seamColor="var(--color-court)" title="TOPSPIN" />
          <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <p className="text-[1.3rem] leading-snug font-semibold lg:col-span-5">{uk ? 'Магазин, де працюють люди, які самі грають.' : 'A shop run by people who actually play.'}</p>
            <nav aria-label={uk ? 'Розділи' : 'Sections'} className="lg:col-span-7">
              <ol className="flex flex-wrap gap-2">
                {[['logo', uk ? 'Логотип' : 'Logo'], ['color', uk ? 'Колір' : 'Colour'], ['type', uk ? 'Шрифти' : 'Type'], ['ui', uk ? 'Компоненти' : 'Components'], ['icons', uk ? 'Іконки' : 'Icons'], ['image', uk ? 'Зображення й рух' : 'Imagery & motion'], ['voice', uk ? 'Тон' : 'Voice']].map(([id, t], i) => (
                  <li key={id}><a href={`#${id}`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/25 px-4 font-semibold transition-colors hover:border-ball hover:text-ball"><span className="tabular text-[0.9rem] opacity-70">{String(i + 1).padStart(2, '0')}</span>{t}</a></li>
                ))}
              </ol>
            </nav>
          </div>
        </div>
      </section>

      <Section n="01" id="logo" title={uk ? 'Логотип' : 'Logo'} lead={uk ? 'Літера «О» — тенісний м’яч. На сайті він обертається при наведенні, як після удару топспіном. Знак-м’яч використовуємо окремо там, де мало місця: іконка, аватар, фавікон.' : 'The “O” is a tennis ball. On the site it spins on hover, like after a topspin shot. The ball mark stands alone where space is tight: icon, avatar, favicon.'}>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
          <div className={`${tile} bg-court`}><Logo className="w-[72%] text-milk" title="TOPSPIN — milk on court" /></div>
          <div className={`${tile} bg-milk-200`}><Logo className="w-[72%] text-graphite" title="TOPSPIN — graphite on milk" /></div>
          <div className={`${tile} bg-graphite`}><Logo className="w-[72%] text-milk" seamColor="var(--color-graphite)" title="TOPSPIN — milk on graphite" /></div>
          <div className={`${tile} bg-ball`}><BallMark className="w-[34%]" ballColor="var(--color-court)" seamColor="var(--color-ball)" /></div>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
          <div className="rounded-[1rem] bg-white p-7 sm:p-9">
            <h3 className="text-h3">{uk ? 'Охоронне поле й розмір' : 'Clear space & size'}</h3>
            <div className="mt-6 grid place-items-center rounded-[0.8rem] bg-milk p-6">
              <div className="relative p-[8%]" style={{ outline: '1.5px dashed var(--color-court-300)', outlineOffset: '-1px' }}>
                <Logo className="w-56 text-graphite sm:w-72" title="" aria-hidden />
                <span className="absolute top-1/2 left-0 w-[8%] -translate-y-1/2 border-t-2 border-clay" aria-hidden />
                <span className="absolute top-0 left-1/2 h-[30%] -translate-x-1/2 border-l-2 border-clay" aria-hidden />
              </div>
            </div>
            <p className="mt-5 text-[1.05rem] text-graphite/80">{uk ? 'Вільне поле з усіх боків — не менше половини діаметра м’яча. Мінімальна ширина: 96 px на екрані, 24 мм у друці.' : 'Keep clear space of at least half the ball’s diameter on every side. Minimum width: 96 px on screen, 24 mm in print.'}</p>
          </div>
          <div className="rounded-[1rem] bg-white p-7 sm:p-9">
            <h3 className="text-h3">{uk ? 'Так не робимо' : 'Don’t'}</h3>
            <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                { el: <Logo className="w-[62%] scale-x-[1.3] text-graphite" title="" aria-hidden />, t: uk ? 'Не розтягувати' : 'Don’t stretch' },
                { el: <Logo className="w-[80%] text-graphite" ballColor="#e04f9a" title="" aria-hidden />, t: uk ? 'Не міняти колір м’яча' : 'Don’t recolour the ball' },
                { el: <Logo className="w-[80%] text-court-300" title="" aria-hidden />, t: uk ? 'Не ставити на слабкий контраст' : 'Don’t use low contrast' },
              ].map((x) => (
                <li key={x.t}>
                  <div className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-[0.7rem] bg-milk">
                    {x.el}
                    <span className="absolute top-2 right-2 grid size-7 place-items-center rounded-full bg-clay-700 text-white" aria-hidden><Icon name="close" size={14} strokeWidth={2.4} /></span>
                  </div>
                  <p className="mt-2 text-[1rem] font-semibold">{x.t}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section n="02" id="color" title={uk ? 'Колір' : 'Colour'} lead={uk ? 'Корт, молоко й графіт — основа. Жовтий м’яч — там, де треба натиснути. Ґрунт — дозовано, як ґрунтовий турнір у календарі.' : 'Court, milk and graphite form the base. Ball yellow marks what to press. Clay is used sparingly, like the clay swing in the calendar.'}>
        <div className="flex h-5 overflow-hidden rounded-full" role="img" aria-label={uk ? 'Пропорції кольорів' : 'Colour proportions'}>
          {[...palette].sort((a, b) => b.share - a.share).map((c) => <span key={c.k} style={{ background: c.hex, flexGrow: c.share }} className={c.k === 'milk' ? 'shadow-[inset_0_0_0_1px_var(--color-line)]' : ''} />)}
        </div>
        <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {palette.map((c, i) => (
            <li key={c.k} className="overflow-hidden rounded-[1rem] bg-white" data-reveal style={{ ['--d' as string]: i * 70 }}>
              <div className="flex aspect-[4/3] flex-col justify-between p-5" style={{ background: c.hex, color: c.fg, boxShadow: c.k === 'milk' ? 'inset 0 0 0 1px var(--color-line)' : undefined }}>
                <span className="font-display text-[1.4rem] font-bold">{c.name}</span>
                <span className="font-display text-[2.2rem] font-bold tracking-[-0.04em] tabular">{c.share}%</span>
              </div>
              <div className="p-5">
                <p className="font-mono text-[1rem] font-semibold">{c.hex}</p>
                <p className="text-[0.95rem] text-ink-soft">RGB {rgb(c.hex)}</p>
                <p className="mt-3 text-[1rem] leading-snug">{c.role}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-3">
          <div className="rounded-[1rem] bg-white p-7 lg:col-span-2">
            <h3 className="text-h3">{uk ? 'Контраст (WCAG)' : 'Contrast (WCAG)'}</h3>
            <p className="mt-2 text-[1rem] text-graphite/80">{uk ? 'Наша аудиторія — переважно 40+, тому текст на сайті не буває дрібним і сірим. Пари нижче пораховані, а не «на око».' : 'Most of our audience is 40+, so text is never small and grey. The pairs below are calculated, not eyeballed.'}</p>
            <ul className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {pairs.map(([fg, bg, label]) => {
                const r = contrast(fg, bg);
                return (
                  <li key={label} className="flex items-center gap-4 rounded-[0.7rem] p-4" style={{ background: bg, color: fg, boxShadow: bg === C.milk ? 'inset 0 0 0 1px var(--color-line)' : undefined }}>
                    <span className="font-display text-[2rem] font-bold">Aa</span>
                    <span className="leading-tight">
                      <span className="block font-semibold">{label}</span>
                      <span className="text-[0.95rem] tabular">{r.toFixed(1)} : 1 · {r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? (uk ? 'AA для крупного' : 'AA large') : '—'}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="rounded-[1rem] bg-white p-7">
            <h3 className="text-h3">{uk ? 'Під забороною' : 'Off limits'}</h3>
            <ul className="mt-5 space-y-2.5">
              {banned.map((b) => (
                <li key={b} className="flex items-center gap-3 text-[1.05rem]"><span className="grid size-7 flex-none place-items-center rounded-full bg-clay-100 text-clay-700" aria-hidden><Icon name="close" size={14} strokeWidth={2.4} /></span>{b}</li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section n="03" id="type" title={uk ? 'Шрифти' : 'Type'} lead={uk ? 'Три гарнітури з кирилицею. Заголовки щільні й великі, текст — від 17 px із повітряним інтерліньяжем.' : 'Three typefaces with Cyrillic. Headlines are tight and large; body copy starts at 17 px with generous leading.'}>
        <ul className="grid grid-cols-1 gap-3 lg:grid-cols-3">
          {type.map((t) => (
            <li key={t.name} className="flex flex-col rounded-[1rem] bg-white p-7 sm:p-9">
              <p className={`text-[5rem] leading-none ${t.cls}`} aria-hidden>Аа</p>
              <h3 className="mt-6 text-h3">{t.name}</h3>
              <p className="text-[1rem] text-ink-soft">{t.use} · {t.weights}</p>
              <p className={`mt-6 border-t border-line pt-5 text-[1.3rem] leading-snug ${t.cls}`}>{t.sample}</p>
            </li>
          ))}
        </ul>
        <div className="mt-3 divide-y divide-line overflow-hidden rounded-[1rem] bg-white">
          {scale.map((s) => (
            <div key={s.t} className="grid grid-cols-1 items-baseline gap-2 px-7 py-5 sm:grid-cols-[9rem_8rem_1fr]">
              <span className="font-semibold">{s.t}</span>
              <span className="text-[0.95rem] text-ink-soft tabular">{s.size}</span>
              <span className={`${s.cls} truncate font-display font-bold tracking-[-0.03em]`}>{uk ? 'Топспін' : 'Topspin'}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section n="04" id="ui" title={uk ? 'Компоненти' : 'Components'} lead={uk ? 'Кнопки великі (від 44 px), з чітким підписом. Одна головна дія на екрані — жовта.' : 'Buttons are large (44 px and up) with clear labels. One main action per screen — in yellow.'}>
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <div className="rounded-[1rem] bg-white p-7 sm:p-9">
            <h3 className="text-h3">{uk ? 'Кнопки на світлому' : 'Buttons on light'}</h3>
            <div className="mt-6 flex flex-wrap gap-3">
              <span className="btn btn-primary">{uk ? 'Головна дія' : 'Main action'}</span>
              <span className="btn btn-dark">{uk ? 'Другорядна' : 'Secondary'}</span>
              <span className="btn btn-court">{uk ? 'Корт' : 'Court'}</span>
              <span className="btn btn-outline">{uk ? 'Контурна' : 'Outline'}</span>
            </div>
          </div>
          <div className="rounded-[1rem] bg-court p-7 text-milk sm:p-9">
            <h3 className="text-h3">{uk ? 'Кнопки на темному' : 'Buttons on dark'}</h3>
            <div className="mt-6 flex flex-wrap gap-3">
              <span className="btn btn-primary">{uk ? 'Головна дія' : 'Main action'}</span>
              <span className="btn btn-white">{uk ? 'Біла' : 'White'}</span>
              <span className="btn btn-ghost-light">{uk ? 'Прозора' : 'Ghost'}</span>
            </div>
          </div>
          <div className="rounded-[1rem] bg-white p-7 sm:p-9">
            <h3 className="text-h3">{uk ? 'Бейджі' : 'Badges'}</h3>
            <div className="mt-6 flex flex-wrap gap-2">
              <span className="badge badge-new">{d.common.new}</span>
              <span className="badge badge-hit">{d.common.hit}</span>
              <span className="badge badge-sale">−15%</span>
              <span className="badge badge-test">{uk ? 'Тест-драйв' : 'Test drive'}</span>
              <span className="badge badge-soft">{uk ? 'Поради' : 'Tips'}</span>
            </div>
            <p className="mt-5 text-[1rem] text-graphite/80">{uk ? 'Ґрунт — лише для знижок. Жовтий — лише для новинок і головної дії.' : 'Clay is for discounts only. Yellow is for new items and the main action only.'}</p>
          </div>
          <div className="rounded-[1rem] bg-white p-7 sm:p-9">
            <h3 className="text-h3">{uk ? 'Поля й фільтри' : 'Fields & filters'}</h3>
            <label className="mt-6 block">
              <span className="label">{d.forms.phone}</span>
              <input className="field" placeholder="+380 67 000-00-00" readOnly tabIndex={-1} />
            </label>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="chip is-active">Babolat</span><span className="chip">Wilson</span><span className="chip">Head</span>
            </div>
          </div>
        </div>
      </Section>

      <Section n="05" id="icons" title={uk ? 'Іконки' : 'Icons'} lead={uk ? `Власний набір із ${iconNames.length} іконок: сітка 24 px, лінія 1,6 px, заокруглені кінці. Тенісні предмети намальовані з натури.` : `A custom set of ${iconNames.length} icons: 24 px grid, 1.6 px stroke, round caps. Tennis objects are drawn from life.`}>
        <ul className="grid grid-cols-4 overflow-hidden rounded-[1rem] bg-white sm:grid-cols-6 lg:grid-cols-10">
          {iconNames.map((n) => (
            <li key={n} className="flex aspect-square flex-col items-center justify-center gap-2 p-2 text-center shadow-[inset_-1px_-1px_0_var(--color-line)]">
              <Icon name={n} size={26} />
              <span className="w-full truncate text-[0.82rem] text-ink-soft">{n}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section n="06" id="image" dark title={uk ? 'Зображення й рух' : 'Imagery & motion'} lead={uk ? 'Товари — 3D-рендери на однотонному тлі з текстурою струнної сітки. Жодних фото зі стоків. Рух — плавний вихід (ease-out-expo), 0,5–1,2 с, і повністю вимикається для тих, хто обрав «менше руху».' : 'Products are 3D renders on a flat background with a string-bed texture. No stock photos. Motion uses a smooth ease-out-expo, 0.5–1.2 s, and switches off entirely for “reduce motion”.'}>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {[
            { src: '/img/art/hero-racket.webp', bg: C.court },
            { src: '/img/art/strings-trio.webp', bg: '#F5F3EC' },
            { src: '/img/art/hero-ball.webp', bg: '#252928' },
          ].map((x) => (
            <div key={x.src} className="relative aspect-square overflow-hidden rounded-[1rem]" style={{ background: x.bg }}>
              <span className="strings-bg absolute inset-0 opacity-60" aria-hidden />
              <Image src={x.src} alt="" fill sizes="(min-width:768px) 30vw, 92vw" className="object-contain p-[10%]" />
            </div>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
          {[
            { t: 'ease-out-expo', v: 'cubic-bezier(.16, 1, .3, 1)', p: 'M0 100 C16 0 30 0 100 0' },
            { t: 'ease-in-out-quart', v: 'cubic-bezier(.76, 0, .24, 1)', p: 'M0 100 C76 100 24 0 100 0' },
            { t: 'spring', v: 'cubic-bezier(.34, 1.56, .64, 1)', p: 'M0 100 C34 -56 64 0 100 0' },
          ].map((e) => (
            <div key={e.t} className="flex items-center gap-6 rounded-[1rem] bg-white/6 p-6">
              <svg viewBox="-6 -30 112 140" className="w-24 flex-none" aria-hidden>
                <path d="M0 100 H100 M0 100 V0" stroke="rgba(245,243,236,.25)" strokeWidth="1.5" fill="none" />
                <path d={e.p} stroke="var(--color-ball)" strokeWidth="3.5" fill="none" strokeLinecap="round" />
              </svg>
              <span><span className="block font-semibold">{e.t}</span><span className="font-mono text-[0.92rem] text-milk/75">{e.v}</span></span>
            </div>
          ))}
        </div>
      </Section>

      <Section n="07" id="voice" title={uk ? 'Тон' : 'Voice'} lead={uk ? 'Говоримо як тренер після тренування: коротко, по-людськи, з конкретними цифрами. Без капслоку, знаків оклику й канцеляриту.' : 'We talk like a coach after practice: short, human, with real numbers. No caps lock, exclamation marks or legalese.'}>
        <ul className="grid grid-cols-1 gap-3">
          {voice.map((v, i) => (
            <li key={i} className="grid grid-cols-1 gap-px overflow-hidden rounded-[1rem] bg-line md:grid-cols-2">
              <p className="flex gap-4 bg-white p-6 text-[1.1rem] sm:p-8"><span className="grid size-8 flex-none place-items-center rounded-full bg-court text-ball" aria-label={uk ? 'Так' : 'Do'}><Icon name="check" size={16} strokeWidth={2.4} /></span>{v.yes}</p>
              <p className="flex gap-4 bg-milk-200 p-6 text-[1.1rem] text-graphite/75 sm:p-8"><span className="grid size-8 flex-none place-items-center rounded-full bg-clay-100 text-clay-700" aria-label={uk ? 'Ні' : 'Don’t'}><Icon name="close" size={16} strokeWidth={2.4} /></span><s className="decoration-clay/60">{v.no}</s></p>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
