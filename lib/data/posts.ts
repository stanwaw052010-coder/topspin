import type { CoachId, L10n } from '../types';

export type Block = { t: 'p' | 'h2' | 'quote'; uk: string; en: string } | { t: 'ul'; uk: string[]; en: string[] };
export interface Post {
  slug: string;
  title: L10n;
  excerpt: L10n;
  cover: string;
  coverBg: string;
  tag: 'tips' | 'gear' | 'kids' | 'club';
  author: CoachId;
  date: string;
  readMin: number;
  products?: string[];
  body: Block[];
  published: boolean;
}

export const postTags: Record<Post['tag'], L10n> = {
  tips: { uk: 'Поради', en: 'Tips' },
  gear: { uk: 'Спорядження', en: 'Gear' },
  kids: { uk: 'Дітям', en: 'Kids' },
  club: { uk: 'Майстерня', en: 'Workshop' },
};

export const seedPosts: Post[] = [
  {
    slug: 'yak-obraty-pershu-raketku',
    title: { uk: 'Як обрати першу ракетку і не помилитися', en: 'How to choose your first racket without regret' },
    excerpt: { uk: 'Головка, вага, баланс і ручка — чотири цифри, які вирішують усе. Пояснюємо без маркетингу.', en: 'Head size, weight, balance and grip — four numbers that decide everything. Explained without marketing.' },
    cover: '/img/art/finder-trio.webp',
    coverBg: '#1e4d3a',
    tag: 'tips',
    author: 'maksym',
    date: '2026-11-18',
    readMin: 6,
    products: ['babolat-boost-drive', 'wilson-clash-100-v3', 'babolat-pure-drive-2025'],
    published: true,
    body: [
      { t: 'p', uk: 'Найчастіша помилка новачка — купити ракетку улюбленого гравця. Професійна рама на 315 г із головкою 97 створена для швидкого повного замаху, і на першому році гри вона лише заважатиме. Почніть із того, що допомагає м’ячу перелетіти сітку.', en: 'The most common beginner mistake is buying your favourite pro’s racket. A 315 g frame with a 97 head is built for a fast, full swing — in your first year it will only get in the way. Start with something that helps the ball over the net.' },
      { t: 'h2', uk: 'Головка: 100–110 кв. дюймів', en: 'Head size: 100–110 sq in' },
      { t: 'p', uk: 'Більша головка — більший «солодкий» центр. Нецентральні удари летять глибше, а ви довше граєте розіграш. Для старту оптимально 100–105.', en: 'A bigger head means a bigger sweet spot. Off-centre hits still go deep and rallies last longer. 100–105 is ideal to start.' },
      { t: 'h2', uk: 'Вага: 260–290 г', en: 'Weight: 260–290 g' },
      { t: 'p', uk: 'Легка ракетка не втомлює руку за годину тренування. Коли почнете грати 2–3 рази на тиждень і замах стане довшим — переходьте на 295–300 г.', en: 'A light racket won’t tire your arm in an hour-long session. Once you play 2–3 times a week and your swing lengthens, move up to 295–300 g.' },
      { t: 'h2', uk: 'Ручка: заміряйте, а не вгадуйте', en: 'Grip: measure, don’t guess' },
      { t: 'p', uk: 'Затисніть ракетку в континентальному хваті: між кінчиками пальців і долонею має вміщатися вказівний палець іншої руки. Більшості жінок підходить L1–L2, чоловіків — L2–L3. Якщо сумніваєтесь, беріть меншу: потовщити ручку обмоткою можна, зменшити — ні.', en: 'Hold the racket in a continental grip: the index finger of your other hand should fit between your fingertips and palm. Most women fit L1–L2, most men L2–L3. If in doubt, go smaller — you can build a grip up with an overgrip, but never down.' },
      { t: 'quote', uk: 'Найкраща ракетка — та, якою вам хочеться грати ще. Тому ми даємо тест-ракетки на корт.', en: 'The best racket is the one that makes you want to keep playing. That’s why we lend demo rackets.' },
      { t: 'ul', uk: ['Новачок: Babolat Boost Drive, Head Ti.S6', 'Прогрес 2+ рази на тиждень: Wilson Clash 100, Head Boom MP', 'Хочеться потужності: Babolat Pure Drive'], en: ['Beginner: Babolat Boost Drive, Head Ti.S6', 'Improving, 2+ times a week: Wilson Clash 100, Head Boom MP', 'Want more power: Babolat Pure Drive'] },
    ],
  },
  {
    slug: 'nathyag-strun-shcho-zminuie-1-kg',
    title: { uk: 'Натяг струн: що змінює один кілограм', en: 'String tension: what one kilogram changes' },
    excerpt: { uk: 'Пояснюємо, чому 23 кг — не магічне число, і як підібрати натяг під свою струну й погоду.', en: 'Why 23 kg isn’t a magic number, and how to set tension for your string and the weather.' },
    cover: '/img/art/stringbed.webp',
    coverBg: '#123024',
    tag: 'club',
    author: 'maksym',
    date: '2026-10-30',
    readMin: 5,
    products: ['solinco-hyper-g-125', 'luxilon-alu-power-125', 'wilson-nxt-16'],
    published: true,
    body: [
      { t: 'p', uk: 'У майстерні питання «скільки ставити?» звучить щодня. Коротка відповідь: нижчий натяг — більше потужності й комфорту, вищий — більше контролю. Але різниця між струнами важливіша за різницю в кілограмі.', en: 'In the workshop, “what tension?” comes up every day. Short answer: lower tension means more power and comfort, higher means more control. But the difference between strings matters more than a kilogram.' },
      { t: 'h2', uk: 'Поліестер — нижче', en: 'Polyester — lower' },
      { t: 'p', uk: 'Поліестер жорсткіший і швидше втрачає натяг у перші години. Ставте на 1–2 кг менше, ніж мультифіламент: 22–24 кг для більшості любителів.', en: 'Polyester is stiffer and loses tension faster in the first hours. String it 1–2 kg lower than a multifilament: 22–24 kg for most club players.' },
      { t: 'h2', uk: 'Зима і літо', en: 'Winter and summer' },
      { t: 'p', uk: 'У холодному залі струни «твердіють» — знижуйте натяг на 1 кг. Влітку на відкритому корті можна додати.', en: 'In a cold hall strings feel firmer — drop tension by 1 kg. Outdoors in summer you can add a little.' },
      { t: 'ul', uk: ['Болить лікоть: мультифіламент, 24–25 кг', 'Хочеться обертання: поліестер, 22–23 кг', 'Б’єте сильно й пласко: поліестер, 24–25 кг'], en: ['Elbow pain: multifilament, 24–25 kg', 'Want spin: polyester, 22–23 kg', 'Hit hard and flat: polyester, 24–25 kg'] },
      { t: 'quote', uk: 'Поліестер варто міняти кожні 20–25 годин гри — навіть якщо струна не порвалась. Вона просто «вмирає».', en: 'Replace polyester every 20–25 hours of play — even if it hasn’t broken. It simply goes dead.' },
    ],
  },
  {
    slug: 'dytyacha-raketka-za-vikom',
    title: { uk: 'Дитяча ракетка: таблиця за віком і зростом', en: 'Junior rackets: a size chart by age and height' },
    excerpt: { uk: 'Від 19" до 26" — і коли переходити на дорослу. Порада тренерки дитячої групи.', en: 'From 19" to 26" — and when to move to an adult frame. Advice from our junior coach.' },
    cover: '/img/art/kids-hero.webp',
    coverBg: '#edeae0',
    tag: 'kids',
    author: 'olena',
    date: '2026-10-12',
    readMin: 4,
    products: ['babolat-bfly-21', 'head-speed-jr-23', 'wilson-ultra-25-v4', 'babolat-pure-aero-junior-26'],
    published: true,
    body: [
      { t: 'p', uk: 'Занадто довга ракетка змушує дитину тримати її «за шию» й ламає техніку. Занадто коротка — не дає дотягнутися до м’яча. Перевірка проста: поставте ракетку голівкою на підлогу — ручка має торкатися долоні опущеної руки.', en: 'A racket that’s too long forces kids to choke up and breaks technique. Too short and they can’t reach the ball. A simple check: stand the racket head-down on the floor — the handle should touch the palm of their lowered hand.' },
      { t: 'ul', uk: ['4–5 років, до 110 см — 19"', '6–7 років, 110–125 см — 21"', '8–9 років, 125–140 см — 23"', '10–11 років, 140–150 см — 25"', '12+ років, від 150 см — 26"'], en: ['Ages 4–5, under 110 cm — 19"', 'Ages 6–7, 110–125 cm — 21"', 'Ages 8–9, 125–140 cm — 23"', 'Ages 10–11, 140–150 cm — 25"', 'Ages 12+, over 150 cm — 26"'] },
      { t: 'h2', uk: 'М’ячі за стадіями', en: 'Balls by stage' },
      { t: 'p', uk: 'Червоний м’яч (Stage 3) повільніший на 75%, помаранчевий — на 50%, зелений — на 25%. Повільний м’яч дає час підготуватися до удару — і дитина починає грати розіграші вже на першому місяці.', en: 'The red ball (Stage 3) is 75% slower, orange 50%, green 25%. A slower ball gives time to prepare — and kids start rallying within the first month.' },
      { t: 'quote', uk: 'Не купуйте «на виріст». Ракетка на два дюйми довша — це мінус пів року прогресу.', en: 'Don’t buy “to grow into”. Two inches too long costs half a year of progress.' },
    ],
  },
  {
    slug: 'padel-dlya-tenisysta',
    title: { uk: 'Падел для тенісиста: що треба знати перед першою грою', en: 'Padel for tennis players: what to know before your first game' },
    excerpt: { uk: 'Форма ракетки, м’ячі й чому не варто бити так сильно, як у тенісі.', en: 'Racket shapes, balls and why you shouldn’t swing as hard as in tennis.' },
    cover: '/img/art/padel-hero.webp',
    coverBg: '#1c1f1e',
    tag: 'gear',
    author: 'olena',
    date: '2026-09-26',
    readMin: 5,
    products: ['nox-ml10-pro-cup', 'adidas-match-light-33', 'bullpadel-vertex-04'],
    published: true,
    body: [
      { t: 'p', uk: 'Тенісистам у паделі легко й важко водночас: відчуття м’яча вже є, але звичка бити з повного замаху тут шкодить. Корт маленький, а стінки повертають м’яч у гру.', en: 'Padel is both easy and hard for tennis players: you already have ball feel, but the habit of a full swing works against you. The court is small and the walls bring the ball back.' },
      { t: 'h2', uk: 'Форма ракетки', en: 'Racket shape' },
      { t: 'ul', uk: ['Кругла — низький баланс, великий центр, контроль. Для старту.', 'Сльоза — універсал для тих, хто грає і захист, і атаку.', 'Діамант — баланс у голову для смешів. Для досвідчених.'], en: ['Round — low balance, big sweet spot, control. For starters.', 'Teardrop — versatile for players who defend and attack.', 'Diamond — head-heavy for smashes. For experienced players.'] },
      { t: 'p', uk: 'Перший сезон грайте круглою ракеткою з м’якою EVA — вона прощає помилки й береже лікоть.', en: 'Play your first season with a round racket and soft EVA — it forgives mistakes and protects your elbow.' },
    ],
  },
  {
    slug: 'koly-minyaty-obmotku',
    title: { uk: 'Коли міняти обмотку і чому це важливіше, ніж здається', en: 'When to replace your overgrip — and why it matters' },
    excerpt: { uk: 'Найдешевший апгрейд ракетки: близько сотні гривень і дві хвилини часу.', en: 'The cheapest racket upgrade: about a hundred hryvnias and two minutes of your time.' },
    cover: '/img/p/yonex-super-grap-mix-1.webp',
    coverBg: '#e3ebde',
    tag: 'tips',
    author: 'maksym',
    date: '2026-09-04',
    readMin: 3,
    products: ['wilson-pro-overgrip', 'tecnifibre-pro-contact', 'yonex-super-grap-mix'],
    published: true,
    body: [
      { t: 'p', uk: 'Стара обмотка ковзає, і ви несвідомо стискаєте ручку сильніше. Звідси — втома передпліччя й той самий тенісний лікоть.', en: 'An old overgrip slips, so you unconsciously squeeze harder. That leads to forearm fatigue — and tennis elbow.' },
      { t: 'ul', uk: ['Граєте 1–2 рази на тиждень — міняйте раз на 2–3 тижні', 'Граєте 3+ рази — щотижня', 'Сильно пітніють руки — суха обмотка Tecnifibre Pro Contact'], en: ['Play 1–2 times a week — replace every 2–3 weeks', 'Play 3+ times — every week', 'Sweaty hands — a dry grip like Tecnifibre Pro Contact'] },
      { t: 'quote', uk: 'Намотуйте з нахлестом 3–5 мм від торця до горла — і закінчуйте фіксуючою стрічкою під кутом.', en: 'Wrap with a 3–5 mm overlap from butt to throat — and finish with the tape at an angle.' },
    ],
  },
  {
    slug: 'vzuttya-hard-chy-grunt',
    title: { uk: 'Взуття для хард-корту чи ґрунту: у чому різниця', en: 'Hard-court vs clay shoes: what’s the difference' },
    excerpt: { uk: 'Протектор, амортизація й гарантія на підошву — розбираємо на прикладі Asics та Adidas.', en: 'Outsole patterns, cushioning and outsole warranties — explained with Asics and Adidas.' },
    cover: '/img/p/asics-gel-resolution-9-2.webp',
    coverBg: '#dfe9e2',
    tag: 'gear',
    author: 'olena',
    date: '2026-08-15',
    readMin: 4,
    products: ['asics-gel-resolution-9', 'asics-solution-speed-ff-3-clay', 'adidas-barricade-13'],
    published: true,
    body: [
      { t: 'p', uk: 'Хард-корт «з’їдає» підошву швидше за все. Взуття для нього має щільнішу гуму й більше амортизації в п’яті. Ґрунтова модель має протектор «ялинка», який не забивається й дає контрольоване ковзання.', en: 'Hard courts wear outsoles out fastest. Hard-court shoes use denser rubber and more heel cushioning. Clay shoes have a herringbone pattern that won’t clog and lets you slide under control.' },
      { t: 'p', uk: 'All court — компроміс для тих, хто грає на різних покриттях. Якщо 80% часу ви на харді — беріть хард-модель.', en: 'All-court shoes are a compromise if you play on different surfaces. If 80% of your time is on hard courts, buy a hard-court model.' },
      { t: 'quote', uk: 'Ніколи не грайте в бігових кросівках: вони створені для руху вперед, а теніс — це рух убік.', en: 'Never play in running shoes: they’re built for moving forward, and tennis is about moving sideways.' },
    ],
  },
];
