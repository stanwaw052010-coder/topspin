import type { Metadata } from 'next';
import { getDict } from '@/lib/i18n';
import { href } from '@/lib/i18n/config';
import { alternates } from '@/lib/seo';
import { LegalDoc } from '@/components/content/LegalDoc';
import { ConsentReset } from '@/components/layout/ConsentReset';
import { CONTACTS } from '@/lib/contacts';
import type { LegalSection } from '@/lib/legal';
import type { Locale } from '@/lib/types';

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: getDict(locale).nav.privacy, alternates: alternates(locale, '/privacy') };
}

const uk: LegalSection[] = [
  { id: 'what', title: 'Які дані ми збираємо', body: [
    'Лише ті, без яких неможливо продати товар, надати послугу чи відповісти вам:',
    ['контактні дані: ім’я, телефон, email;', 'дані доставки: місто, відділення, поштомат або адреса;', 'історія замовлень, записів на перетяжку, бонусний рахунок;', 'повідомлення, які ви надсилаєте через форми сайту;', 'технічні дані: тип пристрою, браузер, сторінки, які ви переглядали, — лише якщо ви дозволили аналітичні cookie.'],
    'Ми не отримуємо й не зберігаємо дані платіжних карток: оплату обробляє платіжний сервіс на своїй захищеній сторінці.',
  ] },
  { id: 'why', title: 'Навіщо', body: [
    ['оформити й доставити замовлення, видати чек;', 'записати ракетку на перетяжку й повідомити, коли вона готова;', 'нараховувати й списувати бонуси, застосовувати тренерські ціни;', 'відповідати на звернення, повернення та обмін;', 'надсилати новини й акції — лише якщо ви підписалися; відписатися можна будь-коли в кабінеті або за посиланням у листі.'],
  ] },
  { id: 'cookies', title: 'Cookie та аналітика', body: [
    'Необхідні cookie та локальне сховище браузера працюють завжди: вони тримають кошик, обране, порівняння, вхід в акаунт і ваш вибір щодо cookie.',
    'Аналітичні та маркетингові інструменти (Google Analytics 4 і Meta Pixel) вмикаються лише після натискання «Погоджуюсь». Якщо ви обрали «Лише необхідні», ці скрипти не завантажуються взагалі.',
    'Змінити рішення можна кнопкою внизу сторінки.',
  ] },
  { id: 'share', title: 'Кому ми передаємо дані', body: [
    'Тільки тим, без кого замовлення не виконати, і лише в потрібному обсязі:',
    ['службам доставки (Нова пошта, Укрпошта, кур’єр по Києву) — ім’я, телефон, адресу чи відділення;', 'платіжним сервісам (LiqPay, monobank) — суму й номер замовлення;', 'обліковій системі магазину (BAS/1С) — склад замовлення для залишків і чеків;', 'Google і Meta — знеособлену статистику відвідувань, лише за вашою згодою.'],
    'Ми не продаємо й не передаємо ваші дані для чужої реклами.',
  ] },
  { id: 'keep', title: 'Скільки зберігаємо', body: [
    'Дані замовлень — стільки, скільки цього вимагає податкове й бухгалтерське законодавство. Дані акаунта — доки ви ним користуєтеся; після видалення акаунта ми знеособлюємо їх, крім тих, які мусимо зберігати за законом.',
  ] },
  { id: 'rights', title: 'Ваші права', body: [
    'Відповідно до Закону України «Про захист персональних даних» ви можете:',
    ['дізнатися, які дані про вас ми маємо;', 'виправити їх (частину — самостійно в кабінеті);', 'відкликати згоду на розсилку чи аналітику;', 'попросити видалити акаунт і дані;', 'поскаржитися Уповноваженому Верховної Ради України з прав людини.'],
    `Напишіть на ${CONTACTS.email} — відповімо протягом 30 днів, як того вимагає закон, а зазвичай значно швидше.`,
  ] },
  { id: 'security', title: 'Захист', body: [
    'Сайт працює лише через HTTPS. Паролі зберігаються у вигляді криптографічного хешу, доступ до адмін-панелі мають лише співробітники з окремими ролями.',
  ] },
];

const en: LegalSection[] = [
  { id: 'what', title: 'What we collect', body: [
    'Only what we need to sell you a product, provide a service or reply to you:',
    ['contact details: name, phone, email;', 'delivery details: city, branch, locker or address;', 'order history, stringing bookings, bonus balance;', 'messages you send via the site’s forms;', 'technical data: device type, browser, pages viewed — only if you allowed analytics cookies.'],
    'We never receive or store card details: payments are processed by the payment provider on its own secure page.',
  ] },
  { id: 'why', title: 'Why', body: [
    ['to process and deliver your order and issue a receipt;', 'to book stringing and tell you when your racket is ready;', 'to credit and redeem bonuses and apply coach prices;', 'to handle requests, returns and exchanges;', 'to send news and offers — only if you subscribed; you can unsubscribe any time in your account or via the link in the email.'],
  ] },
  { id: 'cookies', title: 'Cookies & analytics', body: [
    'Necessary cookies and browser storage always work: they keep your cart, favourites, comparison, sign-in and your cookie choice.',
    'Analytics and marketing tools (Google Analytics 4 and Meta Pixel) only switch on after you press “Accept”. If you choose “Necessary only”, those scripts are not loaded at all.',
    'You can change your choice with the button at the bottom of this page.',
  ] },
  { id: 'share', title: 'Who we share data with', body: [
    'Only those we need to fulfil your order, and only what they need:',
    ['delivery services (Nova Poshta, Ukrposhta, Kyiv courier) — name, phone, address or branch;', 'payment providers (LiqPay, monobank) — order amount and number;', 'the shop’s accounting system (BAS/1C) — order contents for stock and receipts;', 'Google and Meta — anonymised visit statistics, only with your consent.'],
    'We never sell your data or share it for other companies’ advertising.',
  ] },
  { id: 'keep', title: 'How long we keep it', body: [
    'Order data — as long as tax and accounting law requires. Account data — while you use the account; after deletion we anonymise it, except what we must keep by law.',
  ] },
  { id: 'rights', title: 'Your rights', body: [
    'Under the Law of Ukraine “On Personal Data Protection” you may:',
    ['find out what data we hold about you;', 'correct it (some of it yourself in your account);', 'withdraw consent for newsletters or analytics;', 'ask us to delete your account and data;', 'complain to the Ukrainian Parliament Commissioner for Human Rights.'],
    `Email ${CONTACTS.email} — we’ll reply within the 30 days the law requires, usually much sooner.`,
  ] },
  { id: 'security', title: 'Security', body: [
    'The site runs on HTTPS only. Passwords are stored as a cryptographic hash, and only staff with dedicated roles can access the admin panel.',
  ] },
];

export default async function PrivacyPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const d = getDict(locale);
  return (
    <LegalDoc
      locale={locale}
      crumbs={[{ name: d.common.home, url: href(locale, '/') }, { name: d.nav.privacy, url: href(locale, '/privacy') }]}
      title={d.nav.privacy}
      lead={locale === 'uk' ? 'Коротко й без дрібного шрифту: які дані ми збираємо, навіщо, кому передаємо і як ви можете ними керувати.' : 'Short and without the small print: what data we collect, why, who we share it with and how you control it.'}
      sections={locale === 'uk' ? uk : en}
      after={<ConsentReset />}
    />
  );
}
