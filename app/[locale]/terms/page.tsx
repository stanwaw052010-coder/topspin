import type { Metadata } from 'next';
import { getDict, money } from '@/lib/i18n';
import { href } from '@/lib/i18n/config';
import { alternates } from '@/lib/seo';
import { LegalDoc } from '@/components/content/LegalDoc';
import { CASHBACK, COACH_DISCOUNT, FREE_SHIPPING_FROM, MAX_BONUS_SHARE } from '@/lib/pricing';
import type { LegalSection } from '@/lib/legal';
import type { Locale } from '@/lib/types';

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: getDict(locale).nav.terms, alternates: alternates(locale, '/terms') };
}

const pct = (n: number) => `${Math.round(n * 100)}%`;

function sections(locale: Locale): LegalSection[] {
  const free = money(FREE_SHIPPING_FROM, locale);
  if (locale === 'uk')
    return [
      { id: 'general', title: 'Загальні положення', body: [
        'Цей документ — публічна оферта інтернет-магазину TOPSPIN відповідно до статей 633 і 641 Цивільного кодексу України. Оформлюючи замовлення на сайті, у Telegram, телефоном або в шоурумі, ви приймаєте її умови.',
        'Продавець — суб’єкт господарювання, зазначений унизу сторінки. Покупець — фізична або юридична особа, яка оформлює замовлення.',
      ] },
      { id: 'order', title: 'Замовлення', body: [
        'Замовлення вважається прийнятим, коли ви отримали його номер на сайті або від менеджера. Якщо товару не виявилося на складі, ми повідомимо вас і запропонуємо заміну або повернемо оплату.',
        'Замовлення в один клік і запит на тест-драйв — це прохання передзвонити: менеджер уточнить деталі, і лише після цього замовлення вважається оформленим.',
      ] },
      { id: 'prices', title: 'Ціни', body: [
        'Ціни вказані в гривнях і включають усі податки. Ціна фіксується в момент оформлення замовлення.',
        `Для підтверджених тренерських акаунтів діє знижка ${pct(COACH_DISCOUNT)}; вона показується в каталозі після входу. Промокоди не сумуються між собою; умови кожного зазначені на сторінці «Акції».`,
      ] },
      { id: 'pay', title: 'Оплата', body: [
        ['карткою онлайн, Apple Pay або Google Pay — через LiqPay чи monobank;', 'накладеним платежем при отриманні у відділенні Нової пошти;', 'за рахунком — для юридичних осіб і ФОП;', 'готівкою або карткою в шоурумі.'],
        'Деталі й обмеження окремих способів — на сторінці «Доставка і оплата».',
      ] },
      { id: 'delivery', title: 'Доставка', body: [
        `Доставляємо Новою поштою (відділення, поштомат, кур’єр), Укрпоштою, кур’єром по Києву в день замовлення або видаємо в шоурумі. Доставка безкоштовна для замовлень від ${free}. Строки й тарифи — на сторінці «Доставка і оплата».`,
        'Перевіряйте посилку у відділенні при отриманні. Якщо пакування пошкоджене, складіть акт із працівником служби доставки.',
      ] },
      { id: 'returns', title: 'Повернення та обмін', body: [
        'Відповідно до Закону України «Про захист прав споживачів» товар належної якості можна повернути або обміняти протягом 14 днів, не враховуючи дня покупки, якщо він не був у використанні та збережено товарний вигляд, бирки й чек.',
        'Не повертаються: ракетки, натягнуті під ваше замовлення, та струни (зокрема вже натягнуті) — це індивідуальна послуга.',
        'Повернення коштів — протягом 7 днів після отримання товару нами, тим самим способом, яким ви платили. Подати заяву можна на сторінці «Повернення та обмін».',
      ] },
      { id: 'stringing', title: 'Перетяжка', body: [
        'Натяг, струну й строк ви обираєте під час запису; якщо сумніваєтеся, стрингер порадить. Ми відповідаємо за якість роботи, але не за обрив струни під час гри, а також за раму з тріщинами, які були до перетяжки: про них повідомимо до початку роботи.',
        'Ракетку, яку не забрали протягом 30 днів після повідомлення про готовність, ми зберігаємо й нагадуємо про неї; плата за зберігання не стягується.',
      ] },
      { id: 'bonus', title: 'Бонуси, сертифікати й тест-драйв', body: [
        [`кешбек ${pct(CASHBACK)} від суми замовлення нараховується бонусами після його отримання; 1 бонус = 1 ₴;`, `бонусами можна оплатити до ${pct(MAX_BONUS_SHARE)} вартості наступного замовлення; на готівку не обмінюються;`, 'подарунковий сертифікат діє 12 місяців з дня покупки на товари й перетяжку; обміну на гроші не підлягає;', 'тест-драйв ракетки — під заставу (вартість ракетки або документ); перша доба безкоштовна.'],
      ] },
      { id: 'liability', title: 'Відповідальність і спори', body: [
        'Гарантійні строки встановлює виробник і зазначені в картці товару або гарантійному талоні. Спори вирішуємо переговорами, а якщо не вдалося — відповідно до законодавства України.',
      ] },
    ];
  return [
    { id: 'general', title: 'General', body: [
      'This document is the public offer of the TOPSPIN online shop under Articles 633 and 641 of the Civil Code of Ukraine. By placing an order on the site, via Telegram, by phone or in the showroom you accept these terms.',
      'The seller is the business entity listed at the bottom of this page. The buyer is the individual or company placing the order.',
    ] },
    { id: 'order', title: 'Orders', body: [
      'An order is accepted once you receive its number on the site or from a manager. If an item turns out to be out of stock, we will let you know and offer a replacement or a refund.',
      'One-click orders and test-drive requests are callback requests: a manager confirms the details, and only then is the order placed.',
    ] },
    { id: 'prices', title: 'Prices', body: [
      'Prices are in hryvnias and include all taxes. The price is fixed when the order is placed.',
      `Verified coach accounts get ${pct(COACH_DISCOUNT)} off, shown in the catalogue after sign-in. Promo codes cannot be combined; the terms of each are on the Offers page.`,
    ] },
    { id: 'pay', title: 'Payment', body: [
      ['card online, Apple Pay or Google Pay — via LiqPay or monobank;', 'cash on delivery at a Nova Poshta branch;', 'by invoice — for companies and sole traders;', 'cash or card in the showroom.'],
      'Details and limits of each method are on the Delivery & payment page.',
    ] },
    { id: 'delivery', title: 'Delivery', body: [
      `We deliver with Nova Poshta (branch, locker, courier), Ukrposhta, same-day Kyiv courier, or you can collect in the showroom. Delivery is free on orders from ${free}. Times and rates are on the Delivery & payment page.`,
      'Check your parcel at the branch when collecting. If the packaging is damaged, file a report with the carrier’s staff.',
    ] },
    { id: 'returns', title: 'Returns & exchanges', body: [
      'Under the Law of Ukraine “On Consumer Rights Protection”, goods of proper quality may be returned or exchanged within 14 days, not counting the day of purchase, if unused and with their original look, tags and receipt.',
      'Not returnable: rackets strung to your order and strings (including strung ones) — this is a personalised service.',
      'Refunds are made within 7 days of us receiving the item, using your original payment method. Submit a request on the Returns page.',
    ] },
    { id: 'stringing', title: 'Stringing', body: [
      'You choose tension, string and timing when booking; if unsure, the stringer will advise. We stand behind the workmanship but are not liable for strings breaking during play, or for frames with cracks that existed before stringing — we’ll point those out before starting.',
      'Rackets not collected within 30 days of the ready notice are kept safe and we’ll remind you; there is no storage fee.',
    ] },
    { id: 'bonus', title: 'Bonuses, gift cards & test drives', body: [
      [`${pct(CASHBACK)} cashback is credited in bonus points once the order is received; 1 point = 1 ₴;`, `points can cover up to ${pct(MAX_BONUS_SHARE)} of your next order and can’t be exchanged for cash;`, 'gift cards are valid for 12 months from purchase on products and stringing and can’t be exchanged for cash;', 'racket test drives require a deposit (the racket’s price or an ID); the first day is free.'],
    ] },
    { id: 'liability', title: 'Liability & disputes', body: [
      'Warranty periods are set by the manufacturer and shown on the product page or warranty card. We resolve disputes by negotiation, and failing that, under the laws of Ukraine.',
    ] },
  ];
}

export default async function TermsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const d = getDict(locale);
  return (
    <LegalDoc
      locale={locale}
      crumbs={[{ name: d.common.home, url: href(locale, '/') }, { name: d.nav.terms, url: href(locale, '/terms') }]}
      title={d.nav.terms}
      lead={locale === 'uk' ? 'Умови купівлі в TOPSPIN: замовлення, оплата, доставка, повернення, перетяжка й бонуси.' : 'Terms of purchase at TOPSPIN: orders, payment, delivery, returns, stringing and bonuses.'}
      sections={sections(locale)}
    />
  );
}
