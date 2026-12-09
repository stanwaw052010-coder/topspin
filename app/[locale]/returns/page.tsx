import type { Metadata } from 'next';
import { getDict } from '@/lib/i18n';
import { href } from '@/lib/i18n/config';
import { alternates } from '@/lib/seo';
import { faq } from '@/lib/content/faq';
import { CONTACTS } from '@/lib/contacts';
import { PageHero } from '@/components/content/PageHero';
import { FaqList } from '@/components/content/Faq';
import { LeadForm } from '@/components/forms/LeadForm';
import { Icon } from '@/components/ui/Icon';
import type { Locale } from '@/lib/types';

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const uk = locale === 'uk';
  return {
    title: uk ? 'Повернення та обмін — 14 днів' : 'Returns & exchanges — 14 days',
    description: uk ? 'Повернення й обмін протягом 14 днів. Натягнуті на замовлення ракетки та струни поверненню не підлягають.' : 'Returns and exchanges within 14 days. Rackets strung to order and strings can’t be returned.',
    alternates: alternates(locale, '/returns'),
  };
}

export default async function ReturnsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const d = getDict(locale);
  const uk = locale === 'uk';
  const can = uk
    ? ['Товар не був у використанні: без слідів гри на корті', 'Збережені етикетки, плівки й оригінальна упаковка', 'Минуло не більше 14 днів з моменту отримання', 'Є номер замовлення або чек']
    : ['The item is unused: no signs of play on court', 'Labels, protective films and original packaging are intact', 'No more than 14 days since you received it', 'You have the order number or receipt'];
  const cannot = uk
    ? ['Ракетки, натягнуті на ваше замовлення', 'Струни (сети й бобіни) — після розкриття упаковки', 'Подарункові сертифікати після активації', 'Обмотки й віброгасники без упаковки']
    : ['Rackets strung to your order', 'Strings (sets and reels) once the packaging is opened', 'Gift cards once activated', 'Overgrips and dampeners without packaging'];
  const steps = uk
    ? [
        { t: 'Заповніть форму', d: 'Або напишіть у Telegram — вкажіть номер замовлення й причину.' },
        { t: 'Надішліть товар', d: 'Новою поштою на наше відділення або принесіть у шоурум на Антоновича, 48.' },
        { t: 'Отримайте гроші або обмін', d: 'Повертаємо кошти тим самим способом, яким ви платили, — протягом 7 днів після отримання товару.' },
      ]
    : [
        { t: 'Fill in the form', d: 'Or message us on Telegram — include your order number and the reason.' },
        { t: 'Send the item', d: 'By Nova Poshta to our branch or bring it to the showroom at 48 Antonovycha St.' },
        { t: 'Get a refund or exchange', d: 'We refund via your original payment method within 7 days of receiving the item.' },
      ];
  const reasons = uk
    ? [
        { value: 'size', label: 'Не підійшов розмір' },
        { value: 'exchange', label: 'Хочу обміняти на іншу модель' },
        { value: 'defect', label: 'Виробничий дефект' },
        { value: 'wrong', label: 'Отримав не той товар' },
        { value: 'other', label: 'Інше' },
      ]
    : [
        { value: 'size', label: 'Wrong size' },
        { value: 'exchange', label: 'Exchange for another model' },
        { value: 'defect', label: 'Manufacturing defect' },
        { value: 'wrong', label: 'Received the wrong item' },
        { value: 'other', label: 'Other' },
      ];

  return (
    <>
      <PageHero
        crumbs={[{ name: d.common.home, url: href(locale, '/') }, { name: d.nav.returns, url: href(locale, '/returns') }]}
        eyebrow={d.nav.returns}
        title={uk ? '14 днів на повернення й обмін' : '14 days to return or exchange'}
        lead={uk ? 'Не підійшов розмір кросівок чи ракетка не та? Обміняємо або повернемо гроші — без зайвих питань, якщо товар не був у грі.' : 'Shoes don’t fit or the racket isn’t right? We’ll exchange it or refund you — no fuss, as long as it hasn’t been played with.'}
      />

      <section className="container-x grid grid-cols-1 gap-4 py-16 md:grid-cols-2 lg:py-24" aria-label={uk ? 'Умови' : 'Conditions'}>
        <div className="rounded-[1rem] bg-paper p-6 sm:p-9" data-reveal>
          <span className="grid size-12 place-items-center rounded-full bg-court text-milk"><Icon name="check" size={24} strokeWidth={2.2} /></span>
          <h2 className="mt-6 text-h2">{uk ? 'Повертаємо, якщо' : 'We accept returns if'}</h2>
          <ul className="mt-6 space-y-3 text-[1.08rem]">
            {can.map((x) => <li key={x} className="flex gap-3"><Icon name="check" size={20} className="mt-0.5 flex-none text-court" />{x}</li>)}
          </ul>
        </div>
        <div className="rounded-[1rem] bg-clay-100 p-6 sm:p-9" data-reveal style={{ ['--d' as string]: 90 }}>
          <span className="grid size-12 place-items-center rounded-full bg-clay text-milk"><Icon name="close" size={24} strokeWidth={2.2} /></span>
          <h2 className="mt-6 text-h2">{uk ? 'Не підлягають поверненню' : 'Not returnable'}</h2>
          <ul className="mt-6 space-y-3 text-[1.08rem]">
            {cannot.map((x) => <li key={x} className="flex gap-3"><Icon name="close" size={20} className="mt-0.5 flex-none text-clay-700" />{x}</li>)}
          </ul>
          <p className="mt-6 text-graphite/80">{uk ? 'Перетяжка — індивідуальна робота під ваш натяг, тому струну вже не можна продати іншому гравцеві.' : 'Stringing is custom work at your tension, so the string can’t be resold to another player.'}</p>
        </div>
      </section>

      <section className="container-x pb-16 lg:pb-24" aria-labelledby="rsteps-title">
        <h2 id="rsteps-title" className="text-h1" data-reveal-lines>{uk ? 'Як повернути' : 'How to return'}</h2>
        <ol className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.t} className="border-t-2 border-graphite pt-5" data-reveal style={{ ['--d' as string]: i * 90 }}>
              <span className="font-display text-[1.1rem] font-bold text-court tabular">0{i + 1}</span>
              <h3 className="mt-2 text-h3">{s.t}</h3>
              <p className="mt-2 text-[1.05rem] text-graphite/80">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-court text-milk" id="return-form" aria-labelledby="rform-title">
        <div className="container-x grid grid-cols-1 gap-10 py-20 lg:grid-cols-12 lg:py-28">
          <div className="lg:col-span-5">
            <h2 id="rform-title" className="text-h1" data-reveal-lines>{uk ? 'Заявка на повернення' : 'Return request'}</h2>
            <p className="mt-4 max-w-md text-[1.1rem] text-milk/85">{uk ? 'Менеджер зв’яжеться з вами протягом робочого дня й надішле адресу для відправлення.' : 'A manager will contact you within a business day with the address to ship to.'}</p>
            <a href={CONTACTS.telegram} target="_blank" rel="noopener noreferrer" className="btn btn-ghost-light mt-8"><Icon name="telegram" size={20} />{d.nav.telegram}</a>
          </div>
          <div className="rounded-[1rem] bg-milk p-6 text-graphite sm:p-8 lg:col-span-7">
            <LeadForm
              kind="return"
              extra={[
                { name: 'order', label: uk ? 'Номер замовлення' : 'Order number', required: true, placeholder: '24051' },
                { name: 'reason', label: uk ? 'Причина' : 'Reason', type: 'select', required: true, options: reasons },
              ]}
              messageLabel={uk ? 'Який товар і що сталося' : 'Which item and what happened'}
              messageRequired
            />
          </div>
        </div>
      </section>

      <section className="container-x grid grid-cols-1 gap-10 py-20 lg:grid-cols-12 lg:py-28" aria-labelledby="rfaq-title">
        <h2 id="rfaq-title" className="text-h1 lg:col-span-4">{d.nav.faq}</h2>
        <div className="lg:col-span-8"><FaqList items={faq.returns} locale={locale} /></div>
      </section>
    </>
  );
}
