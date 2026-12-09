import type { CategoryId, L10n, ProductType } from '../types';

export interface Category {
  id: CategoryId;
  name: L10n;
  short: L10n;
  intro: L10n;
  seo: L10n;
  types: { id: ProductType | string; name: L10n }[];
  cover: string;
}

export const categories: Category[] = [
  {
    id: 'rackets',
    name: { uk: 'Ракетки', en: 'Rackets' },
    short: { uk: 'Тенісні, дитячі та тест-ракетки', en: 'Tennis, junior and demo rackets' },
    intro: {
      uk: 'Від першої ракетки до турнірної рами. Кожну модель ми тестуємо на корті й підкажемо вагу, баланс та розмір ручки під вашу гру.',
      en: 'From your first racket to a tournament frame. We play-test every model and help you choose weight, balance and grip size for your game.',
    },
    seo: {
      uk: 'Купити тенісну ракетку в Києві та з доставкою по Україні можна в TOPSPIN — магазині, де працюють тренери. У каталозі — Wilson, Babolat, Head, Yonex, Tecnifibre та Prince лише від офіційних дистриб’юторів. Як обрати ракетку? Новачкам підійде головка 100–110 кв. дюймів і вага 260–290 г — вона прощає помилки й додає потужності. Любителям, які грають 2–3 рази на тиждень, — 295–305 г зі збалансованим профілем. Просунутим гравцям — ракетки 98 кв. дюймів і щільніший малюнок струн для контролю. Не впевнені? Пройдіть підбір ракетки за 3 хвилини або візьміть тест-ракетку на корт клубу-партнера. При купівлі ракетки перша перетяжка — безкоштовна.',
      en: 'Buy a tennis racket in Kyiv or with delivery across Ukraine at TOPSPIN — a shop run by coaches. We stock Wilson, Babolat, Head, Yonex, Tecnifibre and Prince from official distributors only. How to choose? Beginners do best with a 100–110 sq in head and 260–290 g — forgiving and powerful. Club players who hit 2–3 times a week usually prefer 295–305 g with a balanced profile. Advanced players go for 98 sq in heads and denser string patterns for control. Not sure? Take the 3-minute racket finder or borrow a demo racket for our partner club court. Your first stringing is free with every racket.',
    },
    types: [
      { id: 'tennis-racket', name: { uk: 'Тенісні', en: 'Tennis' } },
      { id: 'junior-racket', name: { uk: 'Дитячі', en: 'Junior' } },
      { id: 'test', name: { uk: 'Є тест-ракетка', en: 'Demo available' } },
    ],
    cover: '/img/p/babolat-pure-aero-2023-1.webp',
  },
  {
    id: 'strings',
    name: { uk: 'Струни і перетяжка', en: 'Strings & stringing' },
    short: { uk: 'Сети, бобіни та перетяжка за 24 год', en: 'Sets, reels and 24h stringing' },
    intro: {
      uk: 'Поліестер для обертання, мультифіламент для комфорту, натуральна жила для відчуття. Натягнемо будь-яку струну за 24 години — або за 3 години в експрес-режимі.',
      en: 'Polyester for spin, multifilament for comfort, natural gut for feel. We string any of them within 24 hours — or 3 hours with express service.',
    },
    seo: {
      uk: 'Тенісні струни Luxilon, Solinco, Signum Pro, Babolat, Wilson та Head — сетами по 12 м і бобінами по 200 м. Поліестерові струни дають контроль і обертання, але жорсткіші для руки; мультифіламент м’якший і краще гасить вібрацію; гібрид поєднує обидва. Оптимальний натяг для більшості любителів — 22–25 кг. Замовте струну разом із перетяжкою в нашій майстерні: три професійні верстати, електронний контроль натягу й готовність за 24 години.',
      en: 'Tennis strings by Luxilon, Solinco, Signum Pro, Babolat, Wilson and Head — 12 m sets and 200 m reels. Polyester gives control and spin but is firmer on the arm; multifilament is softer and dampens vibration; a hybrid mixes both. Most club players do best at 22–25 kg. Order a string with stringing in our workshop: three professional machines, electronic tension control and 24-hour turnaround.',
    },
    types: [
      { id: 'string-set', name: { uk: 'Сети 12 м', en: '12 m sets' } },
      { id: 'string-reel', name: { uk: 'Бобіни 200 м', en: '200 m reels' } },
    ],
    cover: '/img/p/solinco-hyper-g-125-1.webp',
  },
  {
    id: 'balls',
    name: { uk: 'М’ячі', en: 'Balls' },
    short: { uk: 'Турнірні, тренувальні, коробки для клубів', en: 'Match, practice and club boxes' },
    intro: {
      uk: 'Турнірні м’ячі для хард-корту й ґрунту, тренувальні коробки для клубів і стадійні м’ячі для дітей.',
      en: 'Match balls for hard and clay courts, practice boxes for clubs and stage balls for kids.',
    },
    seo: {
      uk: 'Тенісні м’ячі Wilson, Head, Babolat, Tecnifibre та Yonex. Для хард-корту обирайте Extra Duty — щільніший фетр довше тримає форму; для ґрунту — Regular Duty. Тренерам і клубам — коробки по 72 м’ячі з оптовою ціною в особистому кабінеті.',
      en: 'Tennis balls by Wilson, Head, Babolat, Tecnifibre and Yonex. On hard courts choose Extra Duty — denser felt lasts longer; on clay go for Regular Duty. Coaches and clubs get 72-ball cases at wholesale prices in their account.',
    },
    types: [
      { id: 'balls', name: { uk: 'Турнірні', en: 'Match' } },
      { id: 'stage-balls', name: { uk: 'Дитячі (стадійні)', en: 'Stage (kids)' } },
      { id: 'padel-balls', name: { uk: 'Для падел', en: 'Padel' } },
    ],
    cover: '/img/p/wilson-championship-extra-duty-1.webp',
  },
  {
    id: 'shoes',
    name: { uk: 'Взуття', en: 'Shoes' },
    short: { uk: 'Хард, ґрунт, all court', en: 'Hard, clay, all court' },
    intro: {
      uk: 'Тенісне взуття під покриття: міцна підошва для хард-корту, «ялинка» для ґрунту та універсальні all court моделі.',
      en: 'Court-specific tennis shoes: durable outsoles for hard courts, herringbone for clay and versatile all-court models.',
    },
    seo: {
      uk: 'Тенісні кросівки Asics, Adidas і Nike для чоловіків, жінок та дітей. Взуття для ґрунту має протектор «ялинка», який не забивається і дає ковзання; для хард-корту — зносостійку підошву та більше амортизації. Розмірна сітка EU/US/см у кожній картці, примірка — у шоурумі на Антоновича, 48.',
      en: 'Asics, Adidas and Nike tennis shoes for men, women and kids. Clay shoes use a herringbone pattern that won’t clog and lets you slide; hard-court shoes have durable outsoles and more cushioning. EU/US/cm size charts on every product page and fitting in our showroom.',
    },
    types: [
      { id: 'hard', name: { uk: 'Хард', en: 'Hard' } },
      { id: 'clay', name: { uk: 'Ґрунт', en: 'Clay' } },
      { id: 'allcourt', name: { uk: 'All court', en: 'All court' } },
    ],
    cover: '/img/p/asics-gel-resolution-9-1.webp',
  },
  {
    id: 'apparel',
    name: { uk: 'Одяг', en: 'Apparel' },
    short: { uk: 'Поло, футболки, шорти, спідниці', en: 'Polos, tees, shorts, skirts' },
    intro: {
      uk: 'Легкий одяг, що відводить вологу й не заважає замаху. Клубна класика й сучасні технічні тканини.',
      en: 'Lightweight, moisture-wicking apparel that never gets in the way of your swing. Club classics and modern technical fabrics.',
    },
    seo: {
      uk: 'Тенісний одяг Nike, Adidas, Asics, Wilson та Head: поло, футболки, шорти, спідниці й сукні. Обирайте тканини з відведенням вологи та вентиляційними зонами — у них комфортно навіть у спекотний матч. Для клубів і шкіл — командні замовлення з нанесенням.',
      en: 'Tennis apparel by Nike, Adidas, Asics, Wilson and Head: polos, tees, shorts, skirts and dresses. Choose moisture-wicking fabrics with ventilation zones to stay comfortable in hot matches. Team orders with printing for clubs and schools.',
    },
    types: [
      { id: 'polo', name: { uk: 'Поло', en: 'Polos' } },
      { id: 'tee', name: { uk: 'Футболки', en: 'Tees' } },
      { id: 'shorts', name: { uk: 'Шорти', en: 'Shorts' } },
      { id: 'skirt', name: { uk: 'Спідниці', en: 'Skirts' } },
      { id: 'dress', name: { uk: 'Сукні', en: 'Dresses' } },
      { id: 'hoodie', name: { uk: 'Худі та кофти', en: 'Hoodies' } },
    ],
    cover: '/img/p/nike-court-advantage-polo-1.webp',
  },
  {
    id: 'bags',
    name: { uk: 'Сумки', en: 'Bags' },
    short: { uk: 'Чохли на 3–12 ракеток, рюкзаки', en: '3–12 racket bags, backpacks' },
    intro: {
      uk: 'Термовідділення захистить струни від спеки, окрема кишеня — для взуття. Від рюкзака на одну ракетку до турнірної сумки на дванадцять.',
      en: 'Thermal compartments protect strings from heat, a separate pocket keeps shoes apart. From a one-racket backpack to a twelve-racket tournament bag.',
    },
    seo: {
      uk: 'Тенісні сумки й рюкзаки Wilson, Babolat, Head, Yonex та Tecnifibre. Термовідділення захищає натяг струн від перепадів температури — особливо важливо влітку та взимку.',
      en: 'Tennis bags and backpacks by Wilson, Babolat, Head, Yonex and Tecnifibre. Thermal compartments protect string tension from temperature swings — especially in summer and winter.',
    },
    types: [
      { id: 'racket-bag', name: { uk: 'Чохли', en: 'Racket bags' } },
      { id: 'backpack', name: { uk: 'Рюкзаки', en: 'Backpacks' } },
    ],
    cover: '/img/p/wilson-super-tour-9-pack-1.webp',
  },
  {
    id: 'accessories',
    name: { uk: 'Аксесуари', en: 'Accessories' },
    short: { uk: 'Обмотки, віброгасники, напульсники', en: 'Overgrips, dampeners, wristbands' },
    intro: {
      uk: 'Дрібниці, які змінюють відчуття від гри: свіжа обмотка, віброгасник, напульсник і пляшка води.',
      en: 'Small things that change how the game feels: a fresh overgrip, a dampener, a wristband and a bottle of water.',
    },
    seo: {
      uk: 'Аксесуари для тенісу: овергріпи Wilson, Tecnifibre, Yonex, віброгасники, напульсники, пов’язки та рушники. Міняйте обмотку кожні 8–10 годин гри — це найдешевший спосіб повернути ракетці «нове» відчуття.',
      en: 'Tennis accessories: Wilson, Tecnifibre and Yonex overgrips, dampeners, wristbands, headbands and towels. Replace your overgrip every 8–10 hours of play — the cheapest way to make your racket feel new again.',
    },
    types: [
      { id: 'overgrip', name: { uk: 'Обмотки', en: 'Overgrips' } },
      { id: 'dampener', name: { uk: 'Віброгасники', en: 'Dampeners' } },
      { id: 'wristband', name: { uk: 'Напульсники', en: 'Wristbands' } },
      { id: 'other', name: { uk: 'Інше', en: 'Other' } },
    ],
    cover: '/img/p/wilson-pro-overgrip-1.webp',
  },
  {
    id: 'padel',
    name: { uk: 'Падел', en: 'Padel' },
    short: { uk: 'Ракетки, м’ячі, взуття', en: 'Rackets, balls, shoes' },
    intro: {
      uk: 'Падел — найшвидше зростаючий ракетковий спорт. Кругла форма — для контролю й старту, «сльоза» — баланс, «діамант» — для атаки.',
      en: 'Padel is the fastest-growing racket sport. Round shapes give control for starters, teardrops offer balance, diamonds are built to attack.',
    },
    seo: {
      uk: 'Ракетки для падел Bullpadel, Nox та Adidas Padel, м’ячі й взуття. Новачкам — кругла форма та м’яка EVA: більша зона «солодкої точки». Атакуючим гравцям — «діамант» із балансом у голову для потужних смешів.',
      en: 'Padel rackets by Bullpadel, Nox and Adidas Padel, plus balls and shoes. Beginners: round shapes with soft EVA for a bigger sweet spot. Attacking players: diamond shapes with head-heavy balance for powerful smashes.',
    },
    types: [
      { id: 'padel-racket', name: { uk: 'Ракетки', en: 'Rackets' } },
      { id: 'padel-balls', name: { uk: 'М’ячі', en: 'Balls' } },
      { id: 'shoes', name: { uk: 'Взуття', en: 'Shoes' } },
    ],
    cover: '/img/p/bullpadel-vertex-04-1.webp',
  },
  {
    id: 'kids',
    name: { uk: 'Дітям', en: 'Kids' },
    short: { uk: 'Ракетки за віком, стадійні м’ячі', en: 'Rackets by age, stage balls' },
    intro: {
      uk: 'Правильна довжина ракетки — це половина техніки. Підбираємо за віком і зростом, а м’ячі — за стадією: червона, помаранчева, зелена.',
      en: 'The right racket length is half the technique. We fit by age and height, and balls by stage: red, orange, green.',
    },
    seo: {
      uk: 'Дитячі тенісні ракетки Babolat, Wilson, Head та Yonex довжиною 19–26 дюймів. Орієнтир: 4–5 років — 19", 6–7 — 21", 8–9 — 23", 10–11 — 25", 12+ — 26". Стадійні м’ячі (червоні, помаранчеві, зелені) повільніші й допомагають дитині швидше навчитися грати в розіграші.',
      en: 'Junior tennis rackets by Babolat, Wilson, Head and Yonex from 19 to 26 inches. Guide: ages 4–5 — 19", 6–7 — 21", 8–9 — 23", 10–11 — 25", 12+ — 26". Stage balls (red, orange, green) are slower and help kids rally sooner.',
    },
    types: [
      { id: 'junior-racket', name: { uk: 'Ракетки', en: 'Rackets' } },
      { id: 'stage-balls', name: { uk: 'М’ячі', en: 'Balls' } },
      { id: 'shoes', name: { uk: 'Взуття', en: 'Shoes' } },
      { id: 'apparel', name: { uk: 'Одяг', en: 'Apparel' } },
    ],
    cover: '/img/p/babolat-pure-aero-junior-26-1.webp',
  },
  {
    id: 'gift',
    name: { uk: 'Подарункові сертифікати', en: 'Gift cards' },
    short: { uk: '1 000 – 10 000 ₴', en: '1,000 – 10,000 ₴' },
    intro: {
      uk: 'Коли не знаєте розмір ручки, але точно знаєте, що людина грає.',
      en: 'For when you don’t know their grip size, but you know they play.',
    },
    seo: { uk: '', en: '' },
    types: [],
    cover: '/img/p/topspin-gift-card-1.webp',
  },
];

export const categoryMap = Object.fromEntries(categories.map((c) => [c.id, c])) as Record<CategoryId, Category>;
export const navCategories: CategoryId[] = ['rackets', 'strings', 'balls', 'shoes', 'apparel', 'bags', 'accessories', 'padel', 'kids'];
