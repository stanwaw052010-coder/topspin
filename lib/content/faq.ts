import type { L10n } from '../types';

export type FaqGroup = 'order' | 'delivery' | 'payment' | 'returns' | 'stringing' | 'rackets' | 'bonus';
export interface FaqItem { q: L10n; a: L10n }

export const faqGroups: { id: FaqGroup; title: L10n }[] = [
  { id: 'rackets', title: { uk: 'Вибір ракетки', en: 'Choosing a racket' } },
  { id: 'stringing', title: { uk: 'Перетяжка', en: 'Stringing' } },
  { id: 'order', title: { uk: 'Замовлення', en: 'Orders' } },
  { id: 'delivery', title: { uk: 'Доставка', en: 'Delivery' } },
  { id: 'payment', title: { uk: 'Оплата', en: 'Payment' } },
  { id: 'returns', title: { uk: 'Повернення та обмін', en: 'Returns & exchanges' } },
  { id: 'bonus', title: { uk: 'Бонуси й сертифікати', en: 'Bonuses & gift cards' } },
];

export const faq: Record<FaqGroup, FaqItem[]> = {
  rackets: [
    {
      q: { uk: 'Як зрозуміти, яка ракетка мені підходить?', en: 'How do I know which racket suits me?' },
      a: {
        uk: 'Пройдіть підбір ракетки на сайті — 5–7 питань про ваш досвід, замах і стан руки, а в результаті три моделі з поясненням. Якщо сумніваєтеся між кількома, візьміть їх на тест: до трьох ракеток на тиждень за заставу.',
        en: 'Take the racket finder on the site — 5–7 questions about your experience, swing and arm, ending with three models and the reasons. If you’re torn between a few, test-drive them: up to three rackets for a week against a deposit.',
      },
    },
    {
      q: { uk: 'Який розмір ручки обрати?', en: 'Which grip size should I choose?' },
      a: {
        uk: 'Виміряйте відстань від середньої складки долоні до кінчика безіменного пальця: 10,5–11 см — L1, 11–11,5 см — L2, 11,5–12 см — L3. Між розмірами беріть менший: товщину легко додати обмоткою, а зменшити ручку не можна.',
        en: 'Measure from the middle palm crease to the tip of your ring finger: 10.5–11 cm — L1, 11–11.5 cm — L2, 11.5–12 cm — L3. Between sizes, take the smaller one: you can add thickness with an overgrip, but you can’t make a handle smaller.',
      },
    },
    {
      q: { uk: 'Як працює тест-драйв ракеток?', en: 'How does the racket test drive work?' },
      a: {
        uk: 'На сторінці ракетки з позначкою «Тест» натисніть «Взяти на тест» і залиште телефон — менеджер узгодить день. Пограти можна на корті клубу-партнера або взяти ракетку з собою: застава — вартість ракетки або документ, перша доба безкоштовна.',
        en: 'On a racket marked “Test”, tap “Test drive” and leave your phone number — a manager will arrange the day. Play on our partner club’s court or take the racket with you: the deposit is the racket price or an ID, and the first day is free.',
      },
    },
    {
      q: { uk: 'Ракетки продаються з натягнутою струною?', en: 'Do rackets come strung?' },
      a: {
        uk: 'Дорослі ракетки вагою від 270 г зазвичай продаються без струни — так ви обираєте струну й натяг під себе. Першу перетяжку при купівлі ракетки робимо безкоштовно, платите лише за струну. Дитячі й легкі ракетки вже натягнуті на заводі.',
        en: 'Adult rackets from 270 g usually come unstrung so you can choose your string and tension. When you buy a racket, the first stringing job is free — you only pay for the string. Junior and light rackets are factory-strung.',
      },
    },
  ],
  stringing: [
    {
      q: { uk: 'Як часто треба перетягувати ракетку?', en: 'How often should I restring?' },
      a: {
        uk: 'Просте правило: стільки разів на рік, скільки разів на тиждень ви граєте. Поліестер втрачає натяг швидше — якщо граєте на ньому, перетягуйте кожні 20–25 годин гри, навіть якщо струна не порвалася.',
        en: 'A simple rule: restring as many times a year as you play per week. Polyester loses tension faster — if you play it, restring every 20–25 hours even if the string hasn’t broken.',
      },
    },
    {
      q: { uk: 'Скільки коштує і скільки триває перетяжка?', en: 'How much does stringing cost and how long does it take?' },
      a: {
        uk: 'Робота — 250 ₴ плюс вартість струни. Стандартний термін — 24 години. Експрес за 3 години — +150 ₴, доступний при записі на конкретний час у шоурумі.',
        en: 'Labour is 250 ₴ plus the string. The standard turnaround is 24 hours. Express in 3 hours is +150 ₴, available when you book a time slot in the showroom.',
      },
    },
    {
      q: { uk: 'Можна принести свою струну?', en: 'Can I bring my own string?' },
      a: {
        uk: 'Так. Оберіть «Принесу свою струну» при записі — платите лише за роботу. Перевіримо, чи підходить довжина для вашої ракетки.',
        en: 'Yes. Choose “I’ll bring my own string” when booking — you pay for labour only. We’ll check the length is right for your racket.',
      },
    },
    {
      q: { uk: 'Я не з Києва. Як перетягнути ракетку?', en: 'I’m not in Kyiv. How can I get my racket strung?' },
      a: {
        uk: 'Оформіть запис із варіантом «Надішлю Новою поштою» й відправте ракетку на наше відділення з номером запису. Перетягнемо в день отримання і відправимо назад — доставку в обидва боки оплачує клієнт.',
        en: 'Book with “I’ll send it by Nova Poshta” and ship the racket to our branch with your booking number. We string it on the day it arrives and send it back — shipping both ways is paid by the customer.',
      },
    },
    {
      q: { uk: 'Що таке гібридна перетяжка?', en: 'What is a hybrid string job?' },
      a: {
        uk: 'Різні струни або різний натяг в основних і поперечних. Найпопулярніше поєднання — поліестер в основних для контролю й обертання та мультифіламент у поперечних для комфорту. Вкажіть побажання в коментарі до запису.',
        en: 'Different strings or tensions in the mains and crosses. The most popular combo is polyester in the mains for control and spin with multifilament in the crosses for comfort. Add your wishes in the booking comment.',
      },
    },
  ],
  order: [
    {
      q: { uk: 'Як оформити замовлення без реєстрації?', en: 'Can I order without an account?' },
      a: {
        uk: 'Так. Достатньо вказати ім’я, телефон і спосіб доставки. Також є «Купити в 1 клік» на сторінці товару — менеджер передзвонить і все уточнить.',
        en: 'Yes. Just enter your name, phone and delivery method. There’s also “1-click order” on the product page — a manager will call you back to confirm the details.',
      },
    },
    {
      q: { uk: 'Чи можна натягнути струну на ракетку, яку я купую онлайн?', en: 'Can you string a racket I buy online?' },
      a: {
        uk: 'Так, оберіть «Натягнути струну» на сторінці ракетки або в кошику — виберіть струну й натяг. Робота безкоштовна, відправимо вже готову до гри ракетку.',
        en: 'Yes — choose “String it for me” on the racket page or in the cart, then pick a string and tension. Labour is free and we ship the racket ready to play.',
      },
    },
    {
      q: { uk: 'Як дізнатися статус замовлення?', en: 'How do I track my order?' },
      a: {
        uk: 'Статус і номер ТТН видно в особистому кабінеті. Також надсилаємо повідомлення на email або в Telegram при кожній зміні статусу.',
        en: 'The status and tracking number are in your account. We also send an email or Telegram message whenever the status changes.',
      },
    },
  ],
  delivery: [
    {
      q: { uk: 'Скільки коштує доставка?', en: 'How much is delivery?' },
      a: {
        uk: 'Від 3 000 ₴ — безкоштовно по всій Україні. Для менших замовлень — за тарифами перевізника: Нова пошта — поштомат 80 ₴, відділення 90 ₴, кур’єр 140 ₴; Укрпошта 60 ₴. Кур’єр по Києву — 150 ₴, самовивіз із шоуруму безкоштовний.',
        en: 'Free across Ukraine from 3,000 ₴. Below that, carrier rates apply: Nova Poshta locker 80 ₴, branch 90 ₴, courier 140 ₴; Ukrposhta 60 ₴. Kyiv courier is 150 ₴, showroom pickup is free.',
      },
    },
    {
      q: { uk: 'Коли відправите замовлення?', en: 'When will you ship?' },
      a: {
        uk: 'Замовлення, оформлені до 16:00, відправляємо того ж дня. Якщо обрана перетяжка — наступного дня. Кур’єр по Києву доставляє в день замовлення.',
        en: 'Orders placed before 16:00 ship the same day; with stringing — the next day. Kyiv courier delivers on the day of order.',
      },
    },
  ],
  payment: [
    {
      q: { uk: 'Які способи оплати доступні?', en: 'Which payment methods do you accept?' },
      a: {
        uk: 'Карткою онлайн (Visa, Mastercard, Apple Pay, Google Pay), оплата частинами від monobank і ПриватБанку, накладений платіж Нової пошти, безготівковий рахунок для ФОП і юросіб та оплата в шоурумі.',
        en: 'Card online (Visa, Mastercard, Apple Pay, Google Pay), instalments from monobank and PrivatBank, Nova Poshta cash on delivery, bank transfer for businesses and payment in the showroom.',
      },
    },
  ],
  returns: [
    {
      q: { uk: 'Чи можна повернути товар?', en: 'Can I return an item?' },
      a: {
        uk: 'Так, протягом 14 днів, якщо товар не був у використанні та збережені етикетки й упаковка. Не підлягають поверненню натягнуті на замовлення ракетки та струни — це індивідуальна робота.',
        en: 'Yes, within 14 days if the item is unused with labels and packaging intact. Rackets strung to order and strings can’t be returned — that’s custom work.',
      },
    },
    {
      q: { uk: 'Не підійшов розмір взуття. Що робити?', en: 'The shoes don’t fit. What now?' },
      a: {
        uk: 'Обміняємо на інший розмір безкоштовно — заповніть форму на сторінці «Повернення та обмін» або напишіть у Telegram.',
        en: 'We’ll exchange them for another size free of charge — fill in the form on the Returns page or message us on Telegram.',
      },
    },
  ],
  bonus: [
    {
      q: { uk: 'Як працює кешбек?', en: 'How does cashback work?' },
      a: {
        uk: 'З кожної покупки повертаємо 3% балами на рахунок у кабінеті. 1 бал = 1 ₴. Бали можна використати на оплату до 20% наступного замовлення.',
        en: 'Every purchase returns 3% as points to your account. 1 point = 1 ₴. Points can cover up to 20% of your next order.',
      },
    },
    {
      q: { uk: 'Що можна купити подарунковим сертифікатом?', en: 'What can I buy with a gift card?' },
      a: {
        uk: 'Будь-які товари й перетяжку — онлайн і в шоурумі. Сертифікат діє 12 місяців, можна використовувати частинами.',
        en: 'Any products and stringing — online and in the showroom. Gift cards are valid for 12 months and can be spent in parts.',
      },
    },
    {
      q: { uk: 'Я тренер. Чи є для мене особливі умови?', en: 'I’m a coach. Do you have special terms?' },
      a: {
        uk: 'Так: тренерські ціни −10% на весь каталог і пріоритетна перетяжка. Подайте заявку в кабінеті або на сторінці «Клубам і тренерам».',
        en: 'Yes: coach prices at −10% across the catalogue and priority stringing. Apply in your account or on the Clubs & coaches page.',
      },
    },
  ],
};
