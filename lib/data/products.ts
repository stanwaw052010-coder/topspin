import type { CategoryId, CoachId, ColorOption, Gender, L10n, Level, PlayProfile, Product, ProductType, Surface, Variant } from '../types';

/* ---------- deterministic stock ---------- */
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
function stockFor(sku: string, max = 6, zeroChance = 0.18) {
  const h = hash(sku);
  if ((h % 1000) / 1000 < zeroChance) return 0;
  return 1 + (h % max);
}
const slugify = (s: string) => s.toLowerCase().replace(/['’.]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const imgs = (slug: string, n: number) => Array.from({ length: n }, (_, i) => `/img/p/${slug}-${i + 1}.webp`);

interface Base {
  brand: string;
  name: string;
  price: number;
  oldPrice?: number;
  isNew?: boolean;
  isHit?: boolean;
  tagline: L10n;
  description: L10n;
  coach?: [CoachId, string, string];
  createdAt?: string;
  popularity?: number;
  look?: Record<string, unknown>;
  slug?: string;
}
let seq = 0;
function base(b: Base, category: CategoryId, type: ProductType, imageCount: number) {
  seq++;
  const slug = b.slug ?? slugify(`${b.brand} ${b.name}`);
  const sku = `TS-${category.slice(0, 3).toUpperCase()}-${String(1000 + seq)}`;
  return {
    id: slug,
    slug,
    sku,
    brand: b.brand,
    category,
    type,
    name: b.name,
    tagline: b.tagline,
    description: b.description,
    coachTip: b.coach ? { coach: b.coach[0], text: { uk: b.coach[1], en: b.coach[2] } } : undefined,
    price: b.price,
    oldPrice: b.oldPrice,
    isNew: b.isNew,
    isHit: b.isHit,
    images: imgs(slug, imageCount),
    imageCount,
    createdAt: b.createdAt ?? '2026-09-01',
    popularity: b.popularity ?? 50,
    look: b.look,
  };
}
function variantsFrom(sku: string, key: 'grip' | 'size' | 'color', values: string[], opts: { max?: number; zero?: number; price?: Record<string, number> } = {}): Variant[] {
  return values.map((v) => {
    const vsku = `${sku}-${v.replace(/[^A-Za-z0-9]/g, '')}`;
    const stock = stockFor(vsku, opts.max ?? 6, opts.zero ?? 0.18);
    return { id: vsku, sku: vsku, [key]: v, stock, showroom: stock > 0 && hash(vsku + 's') % 3 !== 0, price: opts.price?.[v] } as Variant;
  });
}

/* ---------- RACKETS ---------- */
interface RacketIn extends Base {
  weight: number;
  head: number;
  balance: number;
  length?: number;
  pattern: string;
  ra: number;
  beam: string;
  swing?: number;
  levels: Level[];
  play: PlayProfile;
  testDrive?: boolean;
  grips?: string[];
  images?: number;
}
function racket(r: RacketIn, junior?: { inches: number; ages: [number, number] }): Product {
  const b = base(r, junior ? 'kids' : 'rackets', junior ? 'junior-racket' : 'tennis-racket', r.images ?? (junior ? 2 : 4));
  const length = r.length ?? (junior ? Math.round(junior.inches * 2.54 * 10) / 10 : 68.6);
  return {
    ...b,
    extraCategories: junior ? ['rackets'] : undefined,
    testDrive: r.testDrive,
    specs: {
      weight: r.weight,
      head: r.head,
      headCm: Math.round(r.head * 6.4516),
      balance: r.balance,
      length,
      pattern: r.pattern,
      stiffness: r.ra,
      beam: r.beam,
      ...(r.swing ? { swingweight: r.swing } : {}),
      composition: 'Graphite',
      strung: junior || r.weight < 270 ? 'yes' : 'no',
    },
    variants: junior ? variantsFrom(b.sku, 'grip', ['L0'], { max: 8, zero: 0.05 }) : variantsFrom(b.sku, 'grip', r.grips ?? ['L1', 'L2', 'L3', 'L4'], { max: 5 }),
    levels: junior ? ['kid'] : r.levels,
    play: r.play,
    ages: junior?.ages,
  } as Product;
}

const P = (uk: string, en: string): L10n => ({ uk, en });

const rackets: Product[] = [
  racket({
    brand: 'wilson', name: 'Pro Staff 97 v14', price: 10999, isNew: true, popularity: 88, createdAt: '2026-10-02',
    weight: 315, head: 97, balance: 31, pattern: '16x19', ra: 66, beam: '21.5 mm', swing: 322, levels: ['advanced'], testDrive: true,
    play: { power: 5, control: 9, spin: 7, comfort: 6 },
    tagline: P('Класичне відчуття м’яча й хірургічна точність', 'Classic feel and surgical precision'),
    description: P(
      'Pro Staff — легенда для гравців, які будують розіграш власним ударом. Вага 315 г і баланс у ручку дають стабільність на швидких м’ячах, а головка 97 кв. дюймів — максимум відчуття. Оновлений v14 отримав трохи гнучкішу раму, тож руці стало комфортніше.',
      'The Pro Staff is a legend for players who build points with their own stroke. 315 g and a head-light balance keep it stable against pace, while the 97 sq in head delivers maximum feel. The v14 update is slightly more flexible, so it is kinder on the arm.',
    ),
    coach: ['maksym', 'Беріть, якщо граєте 3+ рази на тиждень і маєте повний замах. Для першого року гри — заважка.', 'Choose it if you play 3+ times a week with a full swing. Too demanding for a first-year player.'],
    look: { stops: [[0, '#141615'], [0.55, '#1a1717'], [0.9, '#5c1f1a'], [1, '#3a1513']], finish: 'chameleon', grip: '#1c1f1e', bumper: '#101211' },
  }),
  racket({
    brand: 'wilson', name: 'Blade 98 16x19 v9', price: 10499, isHit: true, popularity: 92, createdAt: '2026-03-12',
    weight: 305, head: 98, balance: 32, pattern: '16x19', ra: 62, beam: '21 mm', swing: 318, levels: ['amateur', 'advanced'], testDrive: true,
    play: { power: 6, control: 8, spin: 7, comfort: 8 },
    tagline: P('Контроль і гнучкість для атакуючої гри', 'Control and flex for attacking players'),
    description: P(
      'Blade v9 — одна з найпопулярніших рам у клубах Києва. Гнучка конструкція FORTYFIVE° довше тримає м’яч на струнах, тому легко відчувати глибину й напрямок. Підходить тим, хто вже стабільно грає з задньої лінії й хоче більше контролю.',
      'Blade v9 is one of the most popular frames in Kyiv clubs. Its flexible FORTYFIVE° layup keeps the ball on the strings longer, so depth and direction are easy to feel. Ideal for consistent baseliners who want more control.',
    ),
    coach: ['olena', 'Моя особиста ракетка. Натягуйте поліестер на 23 кг — і отримаєте ідеальний баланс контролю й обертання.', 'My personal racket. String a polyester at 23 kg for a perfect mix of control and spin.'],
    look: { stops: [[0, '#0f241b'], [0.5, '#1b4a33'], [1, '#2f6e45']], finish: 'chameleon', side: '#123024', grip: '#1c1f1e' },
  }),
  racket({
    brand: 'wilson', name: 'Clash 100 v3', price: 9799, isNew: true, popularity: 80, createdAt: '2026-08-20',
    weight: 295, head: 100, balance: 32.5, pattern: '16x19', ra: 55, beam: '24 mm', swing: 310, levels: ['beginner', 'amateur'], testDrive: true,
    play: { power: 7, control: 7, spin: 7, comfort: 10 },
    tagline: P('Найм’якша рама в каталозі — рука скаже дякую', 'The softest frame we stock — your arm will thank you'),
    description: P(
      'Clash поєднує гнучкість і стабільність так, як раніше не вміла жодна рама. RA 55 — найнижча жорсткість у нашому каталозі: ідеально для тих, хто відчуває лікоть чи плече. При цьому потужності вистачає для впевненої гри з задньої лінії.',
      'Clash combines flex and stability like no frame before it. An RA of 55 is the lowest stiffness in our catalogue — ideal if you feel your elbow or shoulder. Yet it still has plenty of power for confident baseline play.',
    ),
    coach: ['maksym', 'Перша рекомендація, якщо болить лікоть. Додайте мультифіламент — і це найкомфортніша зв’язка в магазині.', 'My first pick for tennis elbow. Add a multifilament string and it’s the most comfortable setup in the shop.'],
    look: { stops: [[0, '#151716'], [0.48, '#151716'], [0.6, '#b3261e'], [1, '#c8322a']], finish: 'gloss', grip: '#1c1f1e' },
  }),
  racket({
    brand: 'wilson', name: 'Ultra 100 v5', price: 8999, oldPrice: 10299, popularity: 70, createdAt: '2025-11-02',
    weight: 300, head: 100, balance: 32.5, pattern: '16x19', ra: 69, beam: '23.5–25 mm', swing: 315, levels: ['amateur'],
    play: { power: 8, control: 6, spin: 7, comfort: 6 },
    tagline: P('Легка потужність без зайвих зусиль', 'Easy power with no extra effort'),
    description: P(
      'Ultra дає «безкоштовну» глибину: широкий профіль і жорсткіша рама розганяють м’яч навіть при короткому замаху. Гарний вибір для гравців, які хочуть грати швидше, не змінюючи техніку.',
      'Ultra gives you free depth: a wide beam and stiffer layup accelerate the ball even with a compact swing. A great choice if you want to play faster without changing technique.',
    ),
    look: { stops: [[0, '#0d2a52'], [0.5, '#123e78'], [1, '#1b5bb0']], finish: 'metal', grip: '#1c1f1e' },
  }),
  racket({
    brand: 'babolat', name: 'Pure Aero 2023', price: 9999, isHit: true, popularity: 96, createdAt: '2025-06-01',
    weight: 300, head: 100, balance: 32, pattern: '16x19', ra: 66, beam: '23–26 mm', swing: 320, levels: ['amateur', 'advanced'], testDrive: true,
    play: { power: 8, control: 6, spin: 10, comfort: 6 },
    tagline: P('Король топспіну', 'The king of topspin'),
    description: P(
      'Аеродинамічна рама з відкритим малюнком струн, створена для тих, хто б’є з сильним обертанням. М’яч після удару різко пірнає за сітку — суперник отримує високий і незручний відскок. Наш бестселер серед любителів.',
      'An aerodynamic frame with an open string pattern built for heavy topspin hitters. The ball dives after the net and kicks up high and awkward for your opponent. Our best-seller among club players.',
    ),
    coach: ['olena', 'Якщо ви граєте форхенд «знизу вгору» — це ваша ракетка. Новачкам краще почати з легшої версії Team.', 'If your forehand is a low-to-high brush, this is your racket. Beginners should start with the lighter Team version.'],
    look: { stops: [[0, '#121413'], [0.46, '#121413'], [0.6, '#e2d61b'], [1, '#e9df1f']], finish: 'gloss', grip: '#1c1f1e', strings: '#e7e8a8' },
  }),
  racket({
    brand: 'babolat', name: 'Pure Drive 2025', price: 9999, isNew: true, popularity: 90, createdAt: '2026-01-15',
    weight: 300, head: 100, balance: 32, pattern: '16x19', ra: 71, beam: '23–26 mm', swing: 318, levels: ['amateur'], testDrive: true,
    play: { power: 9, control: 6, spin: 7, comfort: 5 },
    tagline: P('Потужність, швидкість і впізнаваний звук удару', 'Power, speed and that unmistakable sound'),
    description: P(
      'Найпродаваніша ракетка в історії Babolat у новому поколінні. Жорстка рама RA 71 робить кожен удар глибоким і швидким, а оновлений шар SWX Pure Feel згладжує вібрації. Для гравців, які люблять вигравати очко першими.',
      'The best-selling racket in Babolat history, in its new generation. A stiff RA 71 frame makes every shot deep and fast, while the new SWX Pure Feel layer smooths vibrations. For players who like to finish points first.',
    ),
    look: { stops: [[0, '#0c2340'], [0.55, '#0f3566'], [1, '#1d5fae']], finish: 'gloss', side: '#0b1d33', grip: '#1c1f1e' },
  }),
  racket({
    brand: 'babolat', name: 'Pure Strike 98 16x19', price: 10299, popularity: 66, createdAt: '2025-03-01',
    weight: 305, head: 98, balance: 32, pattern: '16x19', ra: 66, beam: '21–23 mm', swing: 320, levels: ['advanced'],
    play: { power: 6, control: 9, spin: 6, comfort: 6 },
    tagline: P('Точність для агресивної гри з задньої лінії', 'Precision for aggressive baseliners'),
    description: P(
      'Pure Strike — для тих, хто вже має швидкий замах і хоче, щоб ракетка слухалась. Компактна головка й щільна рама дають «прицільний» відчуття удару та впевненість на виході до сітки.',
      'Pure Strike is for players who already swing fast and want a racket that obeys. A compact head and solid frame give a laser-like feel and confidence at the net.',
    ),
    look: { stops: [[0, '#151716'], [0.5, '#f1efe8'], [1, '#f1efe8']], finish: 'gloss', side: '#b3261e', grip: '#1c1f1e', bumper: '#151716' },
  }),
  racket({
    brand: 'babolat', name: 'Boost Drive', price: 3499, popularity: 74, createdAt: '2025-02-10',
    weight: 260, head: 105, balance: 33.5, pattern: '16x19', ra: 70, beam: '26 mm', levels: ['beginner'],
    play: { power: 8, control: 5, spin: 6, comfort: 6 },
    tagline: P('Перша доросла ракетка: легка й прощає помилки', 'A first adult racket: light and forgiving'),
    description: P(
      'Натягнута з заводу, легка й з великою головкою — Boost Drive дає новачку головне: м’яч перелітає сітку без надзусиль. Ідеально для перших місяців тренувань і гри з друзями.',
      'Pre-strung, light and with a big head — Boost Drive gives beginners what matters most: the ball clears the net without forcing it. Perfect for the first months of lessons and social games.',
    ),
    coach: ['maksym', 'Ідеальна стартова ракетка. Коли почнете грати 2+ рази на тиждень — переходьте на Pure Drive або Clash.', 'A perfect starter. Once you play 2+ times a week, move up to a Pure Drive or Clash.'],
    look: { stops: [[0, '#1c1f1e'], [0.5, '#1d5fae'], [1, '#2a74c8']], finish: 'gloss', grip: '#1c1f1e' },
    grips: ['L1', 'L2', 'L3'],
  }),
  racket({
    brand: 'head', name: 'Speed MP 2024', price: 9499, popularity: 84, createdAt: '2025-05-05',
    weight: 300, head: 100, balance: 32, pattern: '16x19', ra: 64, beam: '23 mm', swing: 318, levels: ['amateur', 'advanced'], testDrive: true,
    play: { power: 7, control: 8, spin: 7, comfort: 7 },
    tagline: P('Універсал для швидкої гри', 'An all-rounder built for speed'),
    description: P(
      'Speed — найзбалансованіша рама лінійки Head: швидко проходить крізь повітря, тримає напрямок і не карає за неточність. Чудовий вибір, якщо не хочете обирати між потужністю та контролем.',
      'Speed is the most balanced frame in the Head line-up: whippy through the air, accurate and forgiving of off-centre hits. A great pick if you don’t want to choose between power and control.',
    ),
    look: { stops: [[0, '#151716'], [0.48, '#151716'], [0.62, '#f1efe8'], [1, '#f1efe8']], finish: 'gloss', grip: '#f1efe8', gripStripe: 'rgba(0,0,0,0.12)' },
  }),
  racket({
    brand: 'head', name: 'Radical MP 2025', price: 9299, isNew: true, popularity: 72, createdAt: '2026-09-18',
    weight: 300, head: 98, balance: 32, pattern: '16x19', ra: 66, beam: '20–23 mm', swing: 320, levels: ['amateur', 'advanced'],
    play: { power: 7, control: 8, spin: 7, comfort: 6 },
    tagline: P('Для тих, хто грає всім кортом', 'For all-court players'),
    description: P(
      'Radical — рама для різнобічних гравців: впевнено на задній лінії, точно біля сітки. Компактна головка 98 і стабільна конструкція дають контроль, якого не вистачає «спортивним» ракеткам.',
      'Radical is a frame for versatile players: confident from the baseline, precise at the net. The compact 98 head and stable build give the control that power frames lack.',
    ),
    look: { stops: [[0, '#16213a'], [0.5, '#16213a'], [0.64, '#e0711d'], [1, '#ea7b24']], finish: 'gloss', grip: '#1c1f1e' },
  }),
  racket({
    brand: 'head', name: 'Extreme MP 2024', price: 9299, oldPrice: 10599, popularity: 68, createdAt: '2024-11-11',
    weight: 300, head: 100, balance: 32, pattern: '16x19', ra: 67, beam: '23–26 mm', swing: 322, levels: ['amateur'],
    play: { power: 8, control: 6, spin: 9, comfort: 6 },
    tagline: P('Обертання та потужність для сучасного тенісу', 'Spin and power for the modern game'),
    description: P(
      'Відкритий малюнок струн і широкі ґромети дають Extreme «зачеп» для обертання, а аеродинамічна рама — швидкість. Альтернатива Pure Aero з трохи м’якшим відчуттям удару.',
      'An open pattern and wide grommets give Extreme bite on the ball, and the aero frame adds speed. An alternative to the Pure Aero with a slightly softer feel.',
    ),
    look: { stops: [[0, '#121413'], [0.5, '#2c3a10'], [0.7, '#b9d21c'], [1, '#c6dc2c']], finish: 'gloss', grip: '#1c1f1e' },
  }),
  racket({
    brand: 'head', name: 'Boom MP 2024', price: 8799, popularity: 58, createdAt: '2024-09-01',
    weight: 295, head: 100, balance: 32.5, pattern: '16x19', ra: 63, beam: '24–26 mm', swing: 312, levels: ['beginner', 'amateur'],
    play: { power: 8, control: 6, spin: 7, comfort: 7 },
    tagline: P('Яскрава, легка й дуже дружня', 'Bright, light and very friendly'),
    description: P(
      'Boom створена для гравців, які прогресують: легка потужність, великий «солодкий» центр і комфорт завдяки технології Auxetic 2.0. Гарний перехід від стартової ракетки.',
      'Boom is built for improving players: easy power, a big sweet spot and comfort thanks to Auxetic 2.0. A natural next step after a starter racket.',
    ),
    look: { stops: [[0, '#0f2a2c'], [0.5, '#0f3a3d'], [1, '#18a3a0']], finish: 'gloss', grip: '#1c1f1e' },
  }),
  racket({
    brand: 'head', name: 'Ti.S6', price: 2899, popularity: 60, createdAt: '2023-03-01',
    weight: 225, head: 115, balance: 37.5, length: 69.9, pattern: '16x19', ra: 71, beam: '28 mm', levels: ['beginner'],
    play: { power: 10, control: 3, spin: 5, comfort: 5 },
    tagline: P('Легенда для старту та гри «для себе»', 'A legend for starters and casual play'),
    description: P(
      'Наддовга, надлегка, з величезною головкою — Ti.S6 сама «доносить» м’яч. Підходить для гри на відпочинку, старших гравців і тих, хто тримає ракетку вперше.',
      'Extra-long, ultra-light and with a huge head — the Ti.S6 practically delivers the ball for you. Great for holiday games, older players and first-timers.',
    ),
    look: { stops: [[0, '#2b2f2d'], [0.5, '#6d7470'], [1, '#9aa19d']], finish: 'metal', grip: '#1c1f1e' },
    grips: ['L2', 'L3'],
  }),
  racket({
    brand: 'yonex', name: 'EZONE 100 (2025)', price: 9899, isNew: true, isHit: true, popularity: 86, createdAt: '2026-10-20',
    weight: 300, head: 100, balance: 32, pattern: '16x19', ra: 68, beam: '23.5–26 mm', swing: 316, levels: ['amateur'], testDrive: true,
    play: { power: 8, control: 7, spin: 7, comfort: 8 },
    tagline: P('Ізометрична головка — більший «солодкий» центр', 'Isometric head — a bigger sweet spot'),
    description: P(
      'Фірмова квадратна форма головки Yonex збільшує зону ідеального удару, тож навіть нецентральні м’ячі летять глибоко. Нове покоління EZONE стало стабільнішим і м’якшим для руки.',
      'Yonex’s signature squared head enlarges the sweet spot, so even off-centre hits fly deep. The new EZONE generation is more stable and softer on the arm.',
    ),
    look: { stops: [[0, '#0b2c5a'], [0.5, '#0d47a1'], [1, '#2a6fd6']], finish: 'metal', grip: '#1c1f1e', squareness: 2.6 },
  }),
  racket({
    brand: 'yonex', name: 'VCORE 98 (2025)', price: 9899, popularity: 64, createdAt: '2026-02-01',
    weight: 305, head: 98, balance: 32.5, pattern: '16x19', ra: 65, beam: '22–23 mm', swing: 318, levels: ['advanced'],
    play: { power: 6, control: 8, spin: 9, comfort: 6 },
    tagline: P('Обертання з контролем топ-рівня', 'Spin with tour-level control'),
    description: P(
      'VCORE 98 — для гравців, що генерують обертання самостійно й хочуть тримати м’яч у корті при повному замаху. Компактна головка й точне відчуття — улюблена зброя тактиків.',
      'VCORE 98 is for players who generate their own spin and want to keep a full swing inside the lines. A compact head and precise feel — a tactician’s favourite.',
    ),
    look: { stops: [[0, '#2a0e0e'], [0.5, '#8e1a1a'], [1, '#c62828']], finish: 'metal', grip: '#1c1f1e', squareness: 2.55 },
  }),
  racket({
    brand: 'yonex', name: 'Percept 100', price: 9699, oldPrice: 10899, popularity: 55, createdAt: '2025-02-01',
    weight: 300, head: 100, balance: 32.5, pattern: '16x19', ra: 65, beam: '22–23 mm', swing: 314, levels: ['amateur'],
    play: { power: 7, control: 8, spin: 7, comfort: 8 },
    tagline: P('Відчуття м’яча, якому довіряєш', 'A feel you can trust'),
    description: P(
      'Percept — спадкоємець легендарної VCORE Pro: гнучка рама й оливкова класика. Для гравців, яким важливо «чути» м’яч і контролювати глибину.',
      'Percept succeeds the legendary VCORE Pro: a flexible frame in classic olive. For players who want to hear the ball and control depth.',
    ),
    look: { stops: [[0, '#1d2416'], [0.5, '#3b4a26'], [1, '#56693a']], finish: 'matte', grip: '#1c1f1e', squareness: 2.55 },
  }),
  racket({
    brand: 'tecnifibre', name: 'TF40 305 18x20', price: 9499, popularity: 48, createdAt: '2024-08-01',
    weight: 305, head: 98, balance: 31.5, pattern: '18x20', ra: 64, beam: '22 mm', swing: 318, levels: ['advanced'],
    play: { power: 5, control: 10, spin: 5, comfort: 6 },
    tagline: P('Щільний малюнок 18×20 — максимум контролю', 'Dense 18×20 pattern — maximum control'),
    description: P(
      'TF40 — рама для гравців, які б’ють сильно й пласко. Щільний малюнок струн 18×20 «гасить» зайву потужність і дає точну траєкторію, а коробчастий профіль — класичне відчуття.',
      'TF40 is a frame for players who hit hard and flat. The dense 18×20 pattern tames excess power for a precise trajectory, while the box beam gives a classic feel.',
    ),
    look: { stops: [[0, '#121413'], [0.6, '#1e2120'], [1, '#2a2e2c']], finish: 'matte', side: '#8a1d1d', grip: '#1c1f1e', pattern: '18x20' },
  }),
  racket({
    brand: 'tecnifibre', name: 'TFight 300 Isoflex', price: 8999, popularity: 46, createdAt: '2024-06-01',
    weight: 300, head: 98, balance: 32, pattern: '16x19', ra: 65, beam: '22.5 mm', swing: 315, levels: ['amateur', 'advanced'],
    play: { power: 7, control: 8, spin: 7, comfort: 7 },
    tagline: P('Стабільність і чесний зворотний зв’язок', 'Stability and honest feedback'),
    description: P(
      'TFight Isoflex отримала технологію, що вирівнює жорсткість по всій головці: однакове відчуття від центру до країв. Для гравців, які хочуть прогресувати без компромісів.',
      'TFight Isoflex equalises stiffness across the head: the same feel from centre to edge. For players who want to improve without compromise.',
    ),
    look: { stops: [[0, '#151716'], [0.55, '#151716'], [0.68, '#e2571e'], [1, '#e8652a']], finish: 'gloss', grip: '#1c1f1e' },
  }),
  racket({
    brand: 'prince', name: 'Phantom 100X 305', price: 8499, popularity: 40, createdAt: '2024-04-01',
    weight: 305, head: 100, balance: 31.5, pattern: '18x20', ra: 59, beam: '20 mm', swing: 320, levels: ['amateur', 'advanced'],
    play: { power: 5, control: 8, spin: 6, comfort: 9 },
    tagline: P('Тонкий профіль і м’якість старої школи', 'A thin beam with old-school softness'),
    description: P(
      'Phantom — для поціновувачів класичного відчуття: тонкий 20-мм профіль, гнучкість RA 59 і щільний малюнок. Дуже дбайлива до руки рама з контролем турнірного рівня.',
      'Phantom is for lovers of classic feel: a thin 20 mm beam, RA 59 flex and a dense pattern. A very arm-friendly frame with tournament-level control.',
    ),
    look: { stops: [[0, '#0e1f17'], [0.6, '#16382a'], [1, '#2a5a43']], finish: 'matte', side: '#d7f24a', grip: '#1c1f1e', pattern: '18x20', beamD: 2.0 },
  }),
];

/* ---------- JUNIOR RACKETS ---------- */
const juniors: Product[] = [
  racket({
    brand: 'babolat', name: 'Pure Aero Junior 26', price: 4299, isHit: true, popularity: 78,
    weight: 250, head: 100, balance: 32, pattern: '16x19', ra: 64, beam: '23 mm', levels: ['kid'], play: { power: 7, control: 6, spin: 9, comfort: 7 },
    tagline: P('Доросла технологія в юніорському розмірі', 'Grown-up tech in a junior size'),
    description: P('Для юніорів 11–13 років, які вже грають турніри: та сама аеродинаміка й обертання, що в дорослої Pure Aero, але легша вага та довжина 26".', 'For 11–13 year-olds already playing tournaments: the same aero and spin as the adult Pure Aero, with lighter weight and a 26" length.'),
    coach: ['olena', 'Перехід на дорослу ракетку — після 26". Не поспішайте: занадто важка ракетка ламає техніку.', 'Move to an adult frame only after the 26". Don’t rush: a racket that’s too heavy breaks technique.'],
    look: { stops: [[0, '#121413'], [0.46, '#121413'], [0.6, '#e2d61b'], [1, '#e9df1f']], finish: 'gloss', grip: '#1c1f1e', length: 66 },
  }, { inches: 26, ages: [11, 14] }),
  racket({
    brand: 'wilson', name: 'Ultra 25 v4', price: 2999, popularity: 62,
    weight: 245, head: 100, balance: 31, pattern: '16x19', ra: 60, beam: '22 mm', levels: ['kid'], play: { power: 7, control: 6, spin: 6, comfort: 7 },
    tagline: P('Для 9–10 років, коли гра стає серйозною', 'For ages 9–10, when the game gets serious'),
    description: P('Алюмінієво-графітова рама 25" — легка, але стабільна. Помаранчеві й зелені м’ячі грає без проблем.', 'An aluminium-graphite 25" frame — light yet stable. Handles orange and green balls with ease.'),
    look: { stops: [[0, '#0d2a52'], [0.5, '#123e78'], [1, '#1b5bb0']], finish: 'gloss', grip: '#1c1f1e', length: 63.5 },
  }, { inches: 25, ages: [9, 10] }),
  racket({
    brand: 'head', name: 'Speed Jr. 23', price: 2499, popularity: 58,
    weight: 215, head: 95, balance: 30, pattern: '16x18', ra: 55, beam: '21 mm', levels: ['kid'], play: { power: 6, control: 6, spin: 6, comfort: 8 },
    tagline: P('Для 7–8 років і помаранчевого корту', 'For ages 7–8 and the orange court'),
    description: P('Легка алюмінієва рама з дорослим дизайном Speed. Діти обожнюють — і батьки теж, бо витримує падіння на корт.', 'A light aluminium frame with grown-up Speed styling. Kids love it — and parents too, because it survives being dropped.'),
    look: { stops: [[0, '#151716'], [0.48, '#151716'], [0.62, '#f1efe8'], [1, '#f1efe8']], finish: 'gloss', grip: '#1c1f1e', length: 58.4 },
  }, { inches: 23, ages: [7, 8] }),
  racket({
    brand: 'babolat', name: 'B’Fly 21', price: 1699, popularity: 52, slug: 'babolat-bfly-21',
    weight: 200, head: 85, balance: 29, pattern: '16x18', ra: 50, beam: '18 mm', levels: ['kid'], play: { power: 6, control: 6, spin: 5, comfort: 8 },
    tagline: P('Перша ракетка для 5–6 років', 'A first racket for ages 5–6'),
    description: P('Коротка, легка й яскрава — дитина тримає її впевнено з першого заняття. Для червоного корту й м’ячів Stage 3.', 'Short, light and bright — kids hold it confidently from the first lesson. For the red court and Stage 3 balls.'),
    look: { stops: [[0, '#0f2a2c'], [0.5, '#0f3a3d'], [1, '#18a3a0']], finish: 'gloss', grip: '#d7f24a', length: 53.3 },
  }, { inches: 21, ages: [5, 6] }),
  racket({
    brand: 'yonex', name: 'EZONE Junior 25', price: 3299, isNew: true, popularity: 50, createdAt: '2026-10-25',
    weight: 240, head: 100, balance: 31, pattern: '16x19', ra: 60, beam: '22 mm', levels: ['kid'], play: { power: 7, control: 6, spin: 7, comfort: 8 },
    tagline: P('Ізометрична головка для юних атакуючих', 'Isometric head for young attackers'),
    description: P('Графітова 25" ракетка з фірмовою формою Yonex: більше «солодкого» центру — більше впевненості на зеленому м’ячі.', 'A graphite 25" racket with the signature Yonex shape: more sweet spot, more confidence with the green ball.'),
    look: { stops: [[0, '#0b2c5a'], [0.5, '#0d47a1'], [1, '#2a6fd6']], finish: 'metal', grip: '#1c1f1e', squareness: 2.6, length: 63.5 },
  }, { inches: 25, ages: [9, 11] }),
];

/* ---------- PADEL RACKETS ---------- */
interface PadelIn extends Base { shape: 'round' | 'teardrop' | 'diamond'; weight: string; balance: 'low' | 'medium' | 'high'; core: string; face: string; levels: Level[]; play: PlayProfile }
function padelRacket(r: PadelIn): Product {
  const b = base(r, 'padel', 'padel-racket', 3);
  return {
    ...b,
    specs: { shape: r.shape, weight: r.weight, balance: r.balance, core: r.core, face: r.face, thickness: '38 mm' },
    variants: [{ id: b.sku, sku: b.sku, stock: stockFor(b.sku, 5, 0.1), showroom: true }],
    levels: r.levels,
    play: r.play,
  } as Product;
}
const padels: Product[] = [
  padelRacket({ brand: 'bullpadel', name: 'Vertex 04', price: 10999, isNew: true, isHit: true, popularity: 82, createdAt: '2026-09-10', shape: 'diamond', weight: '360–375 g', balance: 'high', core: 'MultiEVA', face: 'Xtend Carbon 18K', levels: ['advanced'], play: { power: 10, control: 6, spin: 8, comfort: 6 }, tagline: P('Атака з балансом у голову', 'Head-heavy attack'), description: P('Діамантова форма й карбон 18K для потужних смешів і віборів. Для досвідчених гравців, які грають біля сітки.', 'A diamond shape and 18K carbon for powerful smashes and volleys. For experienced net players.'), look: { shape: 'diamond', stops: [[0, '#151716'], [1, '#232725']], band: { color: '#d7f24a', w: 2.2, slope: 0.7 }, rim: '#151716' } }),
  padelRacket({ brand: 'bullpadel', name: 'Hack 03', price: 9999, popularity: 70, createdAt: '2025-09-10', shape: 'diamond', weight: '360–375 g', balance: 'high', core: 'Black EVA', face: 'Tricarbon', levels: ['advanced'], play: { power: 9, control: 7, spin: 8, comfort: 6 }, tagline: P('Жорстка, вибухова, швидка', 'Stiff, explosive, fast'), description: P('Жорстка Black EVA і тривимірна поверхня додають «зачеп» і швидкість удару.', 'Stiff Black EVA and a 3D surface add bite and racket-head speed.'), look: { shape: 'diamond', stops: [[0, '#1c1f1e'], [1, '#1c1f1e']], band: { color: '#e8652a', w: 1.6, slope: -0.6 }, ring: '#f1efe8' } }),
  padelRacket({ brand: 'nox', name: 'AT10 Genius 18K', price: 10499, popularity: 76, createdAt: '2026-02-10', shape: 'teardrop', weight: '360–375 g', balance: 'medium', core: 'MLD Black EVA', face: 'Carbon 18K', levels: ['amateur', 'advanced'], play: { power: 8, control: 8, spin: 7, comfort: 7 }, tagline: P('Баланс атаки й контролю', 'Balance of attack and control'), description: P('«Сльоза» з середнім балансом — універсальна зброя для гравців, що грають і захист, і атаку.', 'A teardrop with medium balance — a versatile weapon for players who defend and attack.'), look: { shape: 'teardrop', stops: [[0, '#1c1f1e'], [0.5, '#2b2f2d'], [1, '#d4a73a']], ring: '#d4a73a' } }),
  padelRacket({ brand: 'nox', name: 'ML10 Pro Cup', price: 6499, oldPrice: 7299, popularity: 68, createdAt: '2024-05-01', shape: 'round', weight: '360–375 g', balance: 'low', core: 'Soft EVA', face: 'Fiberglass', levels: ['beginner', 'amateur'], play: { power: 6, control: 9, spin: 6, comfort: 9 }, tagline: P('Найкращий старт у паделі', 'The best start in padel'), description: P('Кругла форма, низький баланс і м’яка EVA — велика зона прощення та контроль для перших сезонів.', 'A round shape, low balance and soft EVA — a big forgiving zone and control for your first seasons.'), look: { shape: 'round', stops: [[0, '#f1efe8'], [1, '#f1efe8']], band: { color: '#1e4d3a', w: 2.6, slope: 0 }, rim: '#1c1f1e' } }),
  padelRacket({ brand: 'adidas', name: 'Metalbone 3.3', price: 11499, isNew: true, popularity: 74, createdAt: '2026-10-01', shape: 'diamond', weight: '345–360 g', balance: 'high', core: 'EVA High Memory', face: 'Carbon Aluminized 24K', levels: ['advanced'], play: { power: 10, control: 6, spin: 8, comfort: 7 }, tagline: P('Регульована вага, максимум потужності', 'Adjustable weight, maximum power'), description: P('Система ваг Weight & Balance дозволяє налаштувати баланс під себе. Для агресивних гравців.', 'The Weight & Balance system lets you tune the balance to your game. For aggressive players.'), look: { shape: 'diamond', stops: [[0, '#151716'], [1, '#151716']], band: { color: '#c8322a', w: 1.8, slope: 0.4 }, ring: '#f1efe8' } }),
  padelRacket({ brand: 'adidas', name: 'Match Light 3.3', price: 3999, popularity: 60, createdAt: '2025-08-01', shape: 'round', weight: '345–355 g', balance: 'low', core: 'Soft Performance EVA', face: 'Fiberglass', levels: ['beginner'], play: { power: 6, control: 8, spin: 5, comfort: 9 }, tagline: P('Легка ракетка для знайомства з паделом', 'A light racket to discover padel'), description: P('Легка, кругла, з м’яким ядром — щоб перші ігри приносили задоволення, а не втомлювали руку.', 'Light, round and soft-cored — so your first games bring joy, not a tired arm.'), look: { shape: 'round', stops: [[0, '#1e4d3a'], [1, '#2a634b']], band: { color: '#d7f24a', w: 1.4, slope: -0.3 }, rim: '#1c1f1e' } }),
];

/* ---------- STRINGS ---------- */
interface StringIn extends Base { material: 'poly' | 'multi' | 'gut' | 'synthetic'; gauge: number; length: number; color: string; colorHex: string; play: PlayProfile; reel?: boolean; images?: number }
function stringP(s: StringIn): Product {
  const b = base(s, 'strings', s.reel ? 'string-reel' : 'string-set', s.images ?? 2);
  return {
    ...b,
    specs: { material: s.material, gauge: s.gauge, stringLength: s.length, color: s.color },
    variants: [{ id: b.sku, sku: b.sku, stock: stockFor(b.sku, 12, 0.06), showroom: true }],
    play: s.play,
    look: { color: s.colorHex, ...(s.look || {}) },
  } as Product;
}
const strings: Product[] = [
  stringP({ brand: 'luxilon', name: 'ALU Power 125', price: 899, isHit: true, popularity: 90, material: 'poly', gauge: 1.25, length: 12.2, color: 'Silver', colorHex: '#a5abae', play: { power: 6, control: 9, spin: 8, comfort: 5 }, tagline: P('Еталон поліестеру серед профі', 'The pro-tour polyester benchmark'), description: P('Алюмінієві волокна дають чітке відчуття й контроль на повному замаху. Найпопулярніша струна в нашій майстерні.', 'Aluminium-infused fibres for crisp feel and control on full swings. The most-strung string in our workshop.'), coach: ['maksym', 'Тримає натяг 3–4 тижні гри. Ставте на 1–2 кг менше, ніж мультифіламент.', 'Holds tension for 3–4 weeks of play. String 1–2 kg lower than a multifilament.'] }),
  stringP({ brand: 'luxilon', name: 'ALU Power 125 Reel 220 m', slug: 'luxilon-alu-power-125-reel', price: 6499, popularity: 40, material: 'poly', gauge: 1.25, length: 220, color: 'Silver', colorHex: '#a5abae', reel: true, play: { power: 6, control: 9, spin: 8, comfort: 5 }, tagline: P('Бобіна для тренерів і тих, хто рве струни', 'A reel for coaches and string breakers'), description: P('220 метрів — це ~18 перетяжок. Вигідно, якщо ви граєте щодня або тренуєте групу.', '220 metres is about 18 restrings. Worth it if you play daily or coach a group.') }),
  stringP({ brand: 'luxilon', name: '4G 125', price: 999, popularity: 45, material: 'poly', gauge: 1.25, length: 12.2, color: 'Gold', colorHex: '#b8933f', play: { power: 5, control: 9, spin: 8, comfort: 4 }, tagline: P('Найдовше тримає натяг', 'Holds tension the longest'), description: P('Жорсткий поліестер для потужних гравців: мінімальна втрата натягу й максимальна довговічність.', 'A firm polyester for big hitters: minimal tension loss and maximum durability.') }),
  stringP({ brand: 'solinco', name: 'Hyper-G 125', price: 549, isHit: true, popularity: 88, material: 'poly', gauge: 1.25, length: 12.2, color: 'Green', colorHex: '#2fa04b', play: { power: 6, control: 8, spin: 9, comfort: 6 }, tagline: P('Квадратний профіль — шалене обертання', 'Square profile — crazy spin'), description: P('Квадратний поліестер «чіпляє» м’яч і дає масу обертання. Найкраще співвідношення ціни та якості в каталозі.', 'A square polyester that grips the ball for heavy spin. The best value in our catalogue.'), coach: ['olena', 'Мій вибір для Blade: 23 кг на основні й 22 на поперечні.', 'My pick for the Blade: 23 kg mains, 22 kg crosses.'] }),
  stringP({ brand: 'solinco', name: 'Hyper-G 125 Reel 200 m', slug: 'solinco-hyper-g-125-reel', price: 4899, popularity: 35, material: 'poly', gauge: 1.25, length: 200, color: 'Green', colorHex: '#2fa04b', reel: true, play: { power: 6, control: 8, spin: 9, comfort: 6 }, tagline: P('16 перетяжок за ціною 9', '16 restrings for the price of 9'), description: P('Бобіна Hyper-G для тих, хто вже знайшов свою струну.', 'A Hyper-G reel for those who have found their string.') }),
  stringP({ brand: 'solinco', name: 'Tour Bite 125', price: 549, popularity: 50, material: 'poly', gauge: 1.25, length: 12.2, color: 'Silver', colorHex: '#c2c6c8', play: { power: 5, control: 9, spin: 9, comfort: 5 }, tagline: P('Гострі грані для максимального «зачепу»', 'Sharp edges for maximum bite'), description: P('Профіль з гострими гранями — для гравців, які будують гру на обертанні.', 'A sharp-edged profile for players whose game is built on spin.') }),
  stringP({ brand: 'signum', name: 'Firestorm 125', price: 449, popularity: 42, material: 'poly', gauge: 1.25, length: 12.2, color: 'Red', colorHex: '#b8262a', play: { power: 6, control: 8, spin: 8, comfort: 6 }, tagline: P('Німецька точність за чесну ціну', 'German precision at a fair price'), description: P('Шестигранний профіль Signum Pro: контроль і обертання з помірною жорсткістю.', 'A hexagonal Signum Pro profile: control and spin with moderate stiffness.') }),
  stringP({ brand: 'signum', name: 'Poly Plasma 123', price: 449, isNew: true, popularity: 38, createdAt: '2026-09-01', material: 'poly', gauge: 1.23, length: 12.2, color: 'Black', colorHex: '#2a2d2c', play: { power: 7, control: 8, spin: 7, comfort: 7 }, tagline: P('М’який поліестер для любителів', 'A soft polyester for club players'), description: P('Тонка 1.23 й еластична — дає відчуття поліестеру без жорсткості для руки.', 'Thin 1.23 and elastic — polyester feel without the harshness.') }),
  stringP({ brand: 'babolat', name: 'RPM Blast 125', price: 799, popularity: 70, material: 'poly', gauge: 1.25, length: 12.2, color: 'Black', colorHex: '#232625', play: { power: 6, control: 8, spin: 9, comfort: 5 }, tagline: P('Струна чемпіонів ґрунту', 'The string of clay champions'), description: P('Восьмигранний ко-полімер з силіконовим покриттям — струни повертаються на місце й «закручують» м’яч.', 'An octagonal co-poly with silicone coating — strings snap back and add spin.') }),
  stringP({ brand: 'wilson', name: 'NXT 16', price: 899, popularity: 56, material: 'multi', gauge: 1.3, length: 12.2, color: 'Natural', colorHex: '#e6dcc2', play: { power: 8, control: 6, spin: 5, comfort: 9 }, tagline: P('Комфорт, близький до натуральної жили', 'Comfort close to natural gut'), description: P('Тисячі мікроволокон гасять вібрацію — найкращий вибір при тенісному лікті.', 'Thousands of micro-fibres dampen vibration — the best choice for tennis elbow.'), coach: ['maksym', 'Ставлю всім, хто скаржиться на лікоть. 24–25 кг.', 'I string it for everyone with elbow pain. 24–25 kg.'] }),
  stringP({ brand: 'tecnifibre', name: 'X-One Biphase 130', price: 899, popularity: 44, material: 'multi', gauge: 1.3, length: 12.2, color: 'Natural', colorHex: '#e9dfc6', play: { power: 8, control: 7, spin: 5, comfort: 9 }, tagline: P('Потужність і м’якість', 'Power and softness'), description: P('Преміальний мультифіламент з поліуретановим покриттям: потужно, м’яко й довговічно.', 'A premium multifilament with PU coating: powerful, soft and durable.') }),
  stringP({ brand: 'babolat', name: 'VS Touch 125', price: 2399, popularity: 30, material: 'gut', gauge: 1.25, length: 12, color: 'Natural', colorHex: '#d9c49a', play: { power: 9, control: 7, spin: 6, comfort: 10 }, tagline: P('Натуральна жила — найкраще відчуття у світі', 'Natural gut — the best feel in the world'), description: P('Еталон відчуття й еластичності. У гібриді з поліестером — вибір багатьох професіоналів.', 'The benchmark for feel and elasticity. In a hybrid with polyester — the choice of many pros.') }),
  stringP({ brand: 'head', name: 'Velocity MLT 16', price: 599, oldPrice: 699, popularity: 48, material: 'multi', gauge: 1.3, length: 12.2, color: 'Natural', colorHex: '#efe6cf', play: { power: 8, control: 6, spin: 5, comfort: 8 }, tagline: P('Доступний комфорт на кожен день', 'Affordable everyday comfort'), description: P('М’який мультифіламент для новачків і любителів. Добре тримає натяг за свою ціну.', 'A soft multifilament for beginners and club players. Holds tension well for the price.') }),
];

/* ---------- BALLS ---------- */
function balls(b: Base & { count: number; surface: string; kind: 'match' | 'stage' | 'padel' | 'box'; stage?: string; look?: Record<string, unknown> }, type: ProductType = 'balls'): Product {
  const cat: CategoryId = type === 'padel-balls' ? 'padel' : type === 'stage-balls' ? 'kids' : 'balls';
  const bb = base(b, cat, type, 2);
  return {
    ...bb,
    extraCategories: cat !== 'balls' ? ['balls'] : undefined,
    specs: { count: b.count, ballSurface: b.surface, ...(b.stage ? { stage: b.stage } : {}) },
    variants: [{ id: bb.sku, sku: bb.sku, stock: stockFor(bb.sku, 30, 0.04), showroom: true }],
  } as Product;
}
const ballProducts: Product[] = [
  balls({ brand: 'wilson', name: 'Championship Extra Duty (4)', slug: 'wilson-championship-extra-duty', price: 299, isHit: true, popularity: 85, count: 4, surface: 'hard', kind: 'match', tagline: P('Тренувальний стандарт для хард-корту', 'The hard-court practice standard'), description: P('Щільний фетр Extra Duty довше тримає форму на жорстких покриттях. Найпопулярніші м’ячі в наших клубах.', 'Dense Extra Duty felt lasts longer on hard courts. The most popular balls in our clubs.'), look: { band: '#b3261e', accent: '#f1efe8', body: '#f2f0e8' } }),
  balls({ brand: 'head', name: 'Tour XT (4)', slug: 'head-tour-xt', price: 349, popularity: 70, count: 4, surface: 'allcourt', kind: 'match', tagline: P('Турнірний м’яч з довгим ресурсом', 'A tournament ball built to last'), description: P('Технологія XT утримує тиск довше — м’ячі «живі» й на третій грі.', 'XT technology holds pressure longer — still lively in your third match.'), look: { band: '#151716', accent: '#d7f24a', body: '#f2f0e8' } }),
  balls({ brand: 'babolat', name: 'Gold Championship (3)', slug: 'babolat-gold-championship', price: 249, popularity: 55, count: 3, surface: 'allcourt', kind: 'match', tagline: P('Офіційний м’яч Ролан Гаррос серії Gold', 'Gold series all-court ball'), description: P('Універсальний м’яч для ґрунту й хард-корту з передбачуваним відскоком.', 'An all-court ball for clay and hard with a predictable bounce.'), look: { band: '#d4a73a', accent: '#151716', body: '#f2f0e8' } }),
  balls({ brand: 'tecnifibre', name: 'X-One (4)', slug: 'tecnifibre-x-one', price: 329, isNew: true, popularity: 50, createdAt: '2026-08-01', count: 4, surface: 'allcourt', kind: 'match', tagline: P('Стабільний відскок і чудове відчуття', 'Consistent bounce, great feel'), description: P('Премієвий фетр і ядро, що тримають однакові характеристики протягом усього матчу.', 'Premium felt and core that stay consistent for the whole match.'), look: { band: '#1c1f1e', accent: '#c8322a', body: '#f2f0e8' } }),
  balls({ brand: 'head', name: 'Championship Box 72', slug: 'head-championship-box-72', price: 5499, popularity: 46, count: 72, surface: 'hard', kind: 'box', tagline: P('Коробка для клубів і тренерів', 'A case for clubs and coaches'), description: P('18 банок по 4 м’ячі. Тренерам і клубам — оптова ціна в особистому кабінеті.', '18 cans of 4 balls. Coaches and clubs get wholesale pricing in their account.'), look: { band: '#1e4d3a', accent: '#d7f24a', body: '#f2f0e8' } }),
];
const stageBalls: Product[] = [
  balls({ brand: 'wilson', name: 'Starter Red Stage 3 (3)', slug: 'wilson-starter-red', price: 249, popularity: 50, count: 3, surface: 'allcourt', kind: 'stage', stage: 'red', tagline: P('Повільний м’яч для 4–8 років', 'A slow ball for ages 4–8'), description: P('На 75% повільніший за дорослий — дитина встигає підготуватися до удару.', '75% slower than an adult ball — kids have time to prepare.'), look: { color: '#d8432f', color2: '#e3c624' } }, 'stage-balls'),
  balls({ brand: 'head', name: 'T.I.P. Orange Stage 2 (3)', slug: 'head-tip-orange', price: 249, popularity: 44, count: 3, surface: 'allcourt', kind: 'stage', stage: 'orange', tagline: P('Для 8–10 років і помаранчевого корту', 'For ages 8–10 and the orange court'), description: P('На 50% повільніший — ідеальний для переходу на більший корт.', '50% slower — ideal for moving up to a bigger court.'), look: { color: '#e9822a', color2: '#e3c624' } }, 'stage-balls'),
  balls({ brand: 'babolat', name: 'Green Stage 1 (3)', slug: 'babolat-green-stage-1', price: 269, popularity: 40, count: 3, surface: 'allcourt', kind: 'stage', stage: 'green', tagline: P('Останній крок до дорослого м’яча', 'The last step before the adult ball'), description: P('На 25% повільніший за стандарт. Для 9–11 років і дорослих новачків.', '25% slower than standard. For ages 9–11 and adult beginners.'), look: { color: '#d6ec3c', dot: '#2fa04b' } }, 'stage-balls'),
];
const padelBalls: Product[] = [
  balls({ brand: 'bullpadel', name: 'Premium Pro (3)', slug: 'bullpadel-premium-pro', price: 279, popularity: 52, count: 3, surface: 'padel', kind: 'padel', tagline: P('Офіційний м’яч професійного туру', 'Official pro-tour ball'), description: P('Швидкий і довговічний м’яч з контрольованим відскоком для скляних кортів.', 'A fast, durable ball with a controlled bounce for glass courts.'), look: { band: '#151716', accent: '#d7f24a', body: '#f2f0e8' } }, 'padel-balls'),
  balls({ brand: 'nox', name: 'Pro Titanium (3)', slug: 'nox-pro-titanium', price: 289, isNew: true, popularity: 44, createdAt: '2026-09-15', count: 3, surface: 'padel', kind: 'padel', tagline: P('Титанова стабільність тиску', 'Titanium pressure stability'), description: P('Тиск тримається довше — м’ячів вистачає на кілька ігор.', 'Holds pressure longer — good for several matches.'), look: { band: '#2b2f2d', accent: '#d4a73a', body: '#f2f0e8' } }, 'padel-balls'),
];

/* ---------- SHOES ---------- */
interface ShoeIn extends Base { gender: Gender; surface: Surface; sizes: string[]; weight: number; drop: number; colorName: L10n }
function shoe(s: ShoeIn, extra?: CategoryId[]): Product {
  const b = base(s, 'shoes', 'shoes', 2);
  return {
    ...b,
    extraCategories: extra,
    gender: s.gender,
    surface: s.surface,
    specs: { surface: s.surface, gender: s.gender, shoeWeight: s.weight, drop: s.drop, colorName: s.colorName.uk },
    colorName: s.colorName,
    variants: variantsFrom(b.sku, 'size', s.sizes, { max: 4, zero: 0.22 }),
  } as Product;
}
const menSizes = ['40', '40.5', '41', '42', '42.5', '43', '44', '44.5', '45', '46'];
const womenSizes = ['36', '37', '37.5', '38', '39', '39.5', '40', '41'];
const shoes: Product[] = [
  shoe({ brand: 'asics', name: 'Gel-Resolution 9', price: 5999, isHit: true, popularity: 90, gender: 'men', surface: 'allcourt', sizes: menSizes, weight: 420, drop: 9, colorName: P('Білий / зелений', 'White / green'), tagline: P('Стабільність для тих, хто бігає весь матч', 'Stability for players who run all match'), description: P('Широка платформа й технологія DYNAWALL тримають стопу на різких змінах напрямку. Гарантія на підошву — 6 місяців від Asics.', 'A wide platform and DYNAWALL keep your foot stable through sharp changes of direction. Asics offers a 6-month outsole guarantee.'), coach: ['maksym', 'Найстабільніша модель у магазині. Якщо часто підвертаєте ногу — беріть її.', 'The most stable shoe we stock. If you tend to roll your ankle — take this one.'], look: { upper: '#f5f3ec', accent: '#1e4d3a', sole: '#1e4d3a', accent2: '#d7f24a', heel: '#1e4d3a' } }),
  shoe({ brand: 'asics', name: 'Solution Speed FF 3 Clay', slug: 'asics-solution-speed-ff-3-clay', price: 6299, isNew: true, popularity: 72, createdAt: '2026-09-01', gender: 'men', surface: 'clay', sizes: menSizes, weight: 335, drop: 8, colorName: P('Графіт / теракота', 'Graphite / clay'), tagline: P('Легкість і ковзання на ґрунті', 'Lightness and slide on clay'), description: P('Легка швидкісна модель з протектором «ялинка», який не забивається ґрунтом.', 'A light speed shoe with a herringbone pattern that won’t clog with clay.'), look: { upper: '#2b2f2d', accent: '#c8653a', sole: '#c8653a', heel: '#1c1f1e', mid: '#f1efe8' } }),
  shoe({ brand: 'asics', name: 'Gel-Dedicate 8', price: 3999, popularity: 64, gender: 'women', surface: 'allcourt', sizes: womenSizes, weight: 300, drop: 10, colorName: P('Молочний / м’ятний', 'Cream / mint'), tagline: P('Надійна модель для регулярних тренувань', 'Reliable for regular training'), description: P('Амортизація GEL у п’яті й міцна підошва — для 2–3 тренувань на тиждень.', 'GEL cushioning in the heel and a durable outsole — for 2–3 sessions a week.'), look: { upper: '#f5f3ec', accent: '#7fbfa6', sole: '#2a634b', heel: '#7fbfa6' } }),
  shoe({ brand: 'adidas', name: 'Barricade 13', price: 6499, isNew: true, popularity: 76, createdAt: '2026-07-15', gender: 'men', surface: 'hard', sizes: menSizes, weight: 440, drop: 10, colorName: P('Білий / чорний', 'White / black'), tagline: P('Броня для хард-корту', 'Armour for hard courts'), description: P('Легендарна міцність Barricade: посилений носок, стабільна п’ята, підошва Adiwear.', 'Legendary Barricade durability: reinforced toe, stable heel and an Adiwear outsole.'), look: { upper: '#f5f3ec', accent: '#151716', sole: '#151716', heel: '#151716', toe: '#2b2f2d' } }),
  shoe({ brand: 'adidas', name: 'Adizero Ubersonic 4.1', price: 5799, oldPrice: 6799, popularity: 58, gender: 'men', surface: 'allcourt', sizes: menSizes, weight: 335, drop: 8, colorName: P('Графіт / жовтий', 'Graphite / yellow'), tagline: P('Швидкість у кожному кроці', 'Speed in every step'), description: P('Легка панчоха-верх і чуйна амортизація для гравців, що люблять темп.', 'A light sock-like upper and responsive cushioning for players who love tempo.'), look: { upper: '#2b2f2d', accent: '#d7f24a', sole: '#151716', heel: '#151716', mid: '#2b2f2d', laces: '#d7f24a' } }),
  shoe({ brand: 'nike', name: 'Court Air Zoom Vapor 11', price: 6199, popularity: 80, gender: 'men', surface: 'hard', sizes: menSizes, weight: 360, drop: 10, colorName: P('Білий / зелений корт', 'White / court green'), tagline: P('Вибухова реакція з Air Zoom', 'Explosive response with Air Zoom'), description: P('Блок Air Zoom під передньою частиною стопи дає миттєвий старт до м’яча.', 'An Air Zoom unit under the forefoot gives an instant first step.'), look: { upper: '#f5f3ec', accent: '#2a634b', sole: '#1e4d3a', accent2: '#d7f24a', heel: '#2a634b' } }),
  shoe({ brand: 'nike', name: 'Court Vapor Lite 2', price: 3699, popularity: 62, gender: 'women', surface: 'hard', sizes: womenSizes, weight: 290, drop: 10, colorName: P('Білий / теракота', 'White / clay'), tagline: P('Легка й доступна для старту', 'Light and accessible for starters'), description: P('Сітчастий верх, що дихає, і міцна гумова підошва для хард-корту.', 'A breathable mesh upper and a durable rubber outsole for hard courts.'), look: { upper: '#f5f3ec', accent: '#c8653a', sole: '#f1efe8', heel: '#c8653a', mid: '#f7f6f0' } }),
  shoe({ brand: 'asics', name: 'Gel-Resolution 9 GS', price: 3799, popularity: 54, gender: 'kids', surface: 'allcourt', sizes: ['32', '33', '34', '35', '36', '37', '38', '39'], weight: 290, drop: 9, colorName: P('Білий / жовтий', 'White / yellow'), tagline: P('Доросла стабільність для юніорів', 'Grown-up stability for juniors'), description: P('Юніорська версія топової моделі — для дітей, які тренуються 3+ рази на тиждень.', 'The junior version of our top shoe — for kids training 3+ times a week.'), look: { upper: '#f5f3ec', accent: '#d7f24a', sole: '#1e4d3a', heel: '#1e4d3a', accent2: '#1e4d3a' } }, ['kids']),
  shoe({ brand: 'bullpadel', name: 'Hack Hybrid Fly 25', slug: 'bullpadel-hack-hybrid-fly', price: 3999, popularity: 48, gender: 'unisex', surface: 'clay', sizes: menSizes, weight: 350, drop: 8, colorName: P('Чорний / жовтий', 'Black / yellow'), tagline: P('Падел-взуття з підошвою для піску', 'Padel shoes for sand-filled turf'), description: P('Гібридна підошва-«ялинка» тримає на штучній траві з піском і дає контрольоване ковзання.', 'A hybrid herringbone outsole grips sand-filled turf and gives a controlled slide.'), look: { upper: '#1c1f1e', accent: '#d7f24a', sole: '#151716', heel: '#d7f24a', mid: '#2b2f2d' } }, ['padel']),
];

/* ---------- APPAREL ---------- */
interface ApparelIn extends Base { kind: ProductType; gender: Gender; sizes: string[]; fabric: L10n; colors?: ColorOption[] }
function apparel(a: ApparelIn, extra?: CategoryId[]): Product {
  const b = base(a, 'apparel', a.kind, 2);
  return {
    ...b,
    extraCategories: extra,
    gender: a.gender,
    specs: { gender: a.gender, fabric: a.fabric.uk, fabricEn: a.fabric.en },
    variants: variantsFrom(b.sku, 'size', a.sizes, { max: 6, zero: 0.15 }),
  } as Product;
}
const sz = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const apparelP: Product[] = [
  apparel({ brand: 'nike', name: 'Court Dri-FIT Advantage Polo', slug: 'nike-court-advantage-polo', kind: 'polo', price: 1799, isHit: true, popularity: 70, gender: 'men', sizes: sz, fabric: P('100% переробленого поліестеру, Dri-FIT', '100% recycled polyester, Dri-FIT'), tagline: P('Клубне поло, що не заважає замаху', 'A club polo that never gets in the way'), description: P('Еластична тканина Dri-FIT відводить вологу, а подовжена спинка не вилазить при подачі.', 'Stretchy Dri-FIT wicks sweat, and a dropped back hem stays tucked when you serve.'), look: { kind: 'polo', color: '#1e4d3a', trim: '#f5f3ec', patch: '#f5f3ec' } }),
  apparel({ brand: 'adidas', name: 'Club Tennis Tee', slug: 'adidas-club-tennis-tee', kind: 'tee', price: 1099, popularity: 60, gender: 'men', sizes: sz, fabric: P('Поліестер з AEROREADY', 'Polyester with AEROREADY'), tagline: P('Базова футболка на кожне тренування', 'An essential tee for every session'), description: P('Легка, швидко сохне й зберігає форму після десятків прань.', 'Light, quick-drying and keeps its shape after dozens of washes.'), look: { kind: 'tee', color: '#f5f3ec', trim: '#1e4d3a', patch: '#1e4d3a' } }),
  apparel({ brand: 'wilson', name: 'Team Seamless Crew', slug: 'wilson-team-seamless-crew', kind: 'tee', price: 1199, isNew: true, popularity: 52, createdAt: '2026-08-20', gender: 'men', sizes: sz, fabric: P('Безшовне в’язання, поліамід', 'Seamless knit, polyamide'), tagline: P('Безшовна — нічого не тре', 'Seamless — nothing chafes'), description: P('Безшовне в’язання з вентиляційними зонами на спині та під руками.', 'A seamless knit with ventilation zones on the back and underarms.'), look: { kind: 'tee', color: '#2b2f2d', trim: '#2b2f2d', patch: '#d7f24a' } }),
  apparel({ brand: 'asics', name: 'Match 7in Short', slug: 'asics-match-7in-short', kind: 'shorts', price: 1399, popularity: 48, gender: 'men', sizes: sz, fabric: P('Поліестер + еластан', 'Polyester + elastane'), tagline: P('Кишені, в які влазить м’яч', 'Pockets that fit a ball'), description: P('Глибокі кишені для двох м’ячів і еластичний пояс — нічого не заважає на подачі.', 'Deep pockets for two balls and an elastic waist — nothing in the way on serve.'), look: { kind: 'shorts', color: '#1c1f1e', trim: '#2b2f2d' } }),
  apparel({ brand: 'nike', name: 'Court Victory Skirt', slug: 'nike-court-victory-skirt', kind: 'skirt', price: 1499, popularity: 58, gender: 'women', sizes: sz.slice(0, 5), fabric: P('Dri-FIT, вбудовані шорти', 'Dri-FIT with built-in shorts'), tagline: P('Плісе з вбудованими шортами', 'Pleats with built-in shorts'), description: P('Класична спідниця з плісе та шортами з кишенею для м’яча.', 'A classic pleated skirt with inner shorts and a ball pocket.'), look: { kind: 'skirt', color: '#f5f3ec', trim: '#1e4d3a' } }),
  apparel({ brand: 'adidas', name: 'Club Pleated Skirt', slug: 'adidas-club-pleated-skirt', kind: 'skirt', price: 1299, oldPrice: 1599, popularity: 42, gender: 'women', sizes: sz.slice(0, 5), fabric: P('Перероблений поліестер', 'Recycled polyester'), tagline: P('Клубна класика в графіті', 'Club classic in graphite'), description: P('Плісирована спідниця з легкої тканини, що швидко сохне.', 'A pleated skirt in a light, quick-drying fabric.'), look: { kind: 'skirt', color: '#2b2f2d', trim: '#2b2f2d' } }),
  apparel({ brand: 'wilson', name: 'Team Dress', slug: 'wilson-team-dress', kind: 'dress', price: 2299, isNew: true, popularity: 46, createdAt: '2026-09-05', gender: 'women', sizes: sz.slice(0, 5), fabric: P('Поліестер + спандекс', 'Polyester + spandex'), tagline: P('Сукня з характером Уімблдону', 'A dress with Wimbledon character'), description: P('Біла класика з зеленою смугою, вбудований топ і свобода руху.', 'White classic with a green stripe, built-in bra and freedom of movement.'), look: { kind: 'dress', color: '#f5f3ec', trim: '#1e4d3a', stripe: '#1e4d3a', stripeY: 25 } }),
  apparel({ brand: 'head', name: 'Club Hoodie', slug: 'head-club-hoodie', kind: 'hoodie', price: 2499, popularity: 40, gender: 'unisex', sizes: sz, fabric: P('Бавовна + поліестер', 'Cotton + polyester'), tagline: P('Для розминки й дороги з корту', 'For warm-ups and the way home'), description: P('М’яка флісова зворотна сторона й блискавка на всю довжину.', 'A soft brushed back and a full-length zip.'), look: { kind: 'hoodie', color: '#1e4d3a' } }),
  apparel({ brand: 'babolat', name: 'Exercise Junior Tee', slug: 'babolat-exercise-junior-tee', kind: 'tee', price: 699, popularity: 36, gender: 'kids', sizes: ['6-8', '8-10', '10-12', '12-14'], fabric: P('Поліестер', 'Polyester'), tagline: P('Для тренувань у тенісній школі', 'For tennis school sessions'), description: P('Легка футболка, що відводить вологу. Витримує щоденні тренування й прання.', 'A light, moisture-wicking tee that survives daily training and washing.'), look: { kind: 'tee', color: '#d7f24a', trim: '#1c1f1e', patch: '#1c1f1e' } }, ['kids']),
  apparel({ brand: 'nike', name: 'Everyday Cushioned Socks (3 pairs)', slug: 'nike-everyday-cushioned-socks', kind: 'socks', price: 599, popularity: 50, gender: 'unisex', sizes: ['S', 'M', 'L', 'XL'], fabric: P('Бавовна + поліестер', 'Cotton + polyester'), tagline: P('Амортизація там, де потрібно', 'Cushioning where you need it'), description: P('Посилена п’ята й носок, рельєфна підтримка склепіння стопи.', 'Reinforced heel and toe with arch support.'), look: { kind: 'socks', color: '#f5f3ec', trim: '#1e4d3a' } }),
];

/* ---------- BAGS ---------- */
function bag(b: Base & { kind: 'racket-bag' | 'backpack'; capacity: number; thermo: boolean }): Product {
  const bb = base(b, 'bags', b.kind, 2);
  return {
    ...bb,
    specs: { capacity: b.capacity, thermo: b.thermo ? 'yes' : 'no' },
    variants: [{ id: bb.sku, sku: bb.sku, stock: stockFor(bb.sku, 4, 0.12), showroom: true }],
  } as Product;
}
const bags: Product[] = [
  bag({ brand: 'wilson', name: 'Super Tour 9 Pack', price: 4999, isHit: true, popularity: 66, kind: 'racket-bag', capacity: 9, thermo: true, tagline: P('Турнірна сумка на 9 ракеток', 'A 9-racket tournament bag'), description: P('Два великих відділення з термозахистом, вентильована кишеня для взуття й лямки-рюкзак.', 'Two large thermal compartments, a vented shoe pocket and backpack straps.'), look: { color: '#1c1f1e', panel: '#2b2f2d', stripe: '#c8322a', patch: '#f1efe8' } }),
  bag({ brand: 'babolat', name: 'Pure Aero RH6', price: 3799, popularity: 56, kind: 'racket-bag', capacity: 6, thermo: true, tagline: P('Компактна на 6 ракеток', 'Compact 6-racket bag'), description: P('Термовідділення для ракеток і окрема кишеня для дрібниць.', 'A thermal racket compartment plus a pocket for small items.'), look: { color: '#121413', panel: '#e2d61b', stripe: '#121413', patch: '#121413' } }),
  bag({ brand: 'head', name: 'Tour Team 12R', price: 3999, oldPrice: 4599, popularity: 44, kind: 'racket-bag', capacity: 12, thermo: true, tagline: P('Для тренерів і турнірних гравців', 'For coaches and tournament players'), description: P('Три відділення, термозахист і місце для повного комплекту на турнірний день.', 'Three compartments, thermal protection and room for a full tournament day.'), look: { color: '#f1efe8', panel: '#1c1f1e', stripe: '#1c1f1e', patch: '#1e4d3a' } }),
  bag({ brand: 'yonex', name: 'Pro Backpack M', slug: 'yonex-pro-backpack', price: 2999, isNew: true, popularity: 50, createdAt: '2026-08-10', kind: 'backpack', capacity: 2, thermo: false, tagline: P('Рюкзак для корту й міста', 'A backpack for court and city'), description: P('Відділення для двох ракеток, ноутбука й взуття — з корту одразу в офіс.', 'Space for two rackets, a laptop and shoes — from court straight to the office.'), look: { kind: 'backpack', color: '#1e4d3a', panel: '#173f2f', patch: '#d7f24a' } }),
  bag({ brand: 'tecnifibre', name: 'Team Dry Backpack', price: 2199, popularity: 38, kind: 'backpack', capacity: 1, thermo: false, tagline: P('Легкий рюкзак на одну ракетку', 'A light one-racket backpack'), description: P('Мінімалістичний рюкзак із водовідштовхувальною тканиною.', 'A minimalist backpack in water-repellent fabric.'), look: { kind: 'backpack', color: '#1c1f1e', panel: '#2b2f2d', patch: '#c8322a' } }),
];

/* ---------- ACCESSORIES ---------- */
function acc(b: Base & { kind: ProductType; specs?: Record<string, string | number> }, extra?: CategoryId[]): Product {
  const bb = base(b, 'accessories', b.kind, 2);
  return {
    ...bb,
    extraCategories: extra,
    specs: b.specs ?? {},
    variants: [{ id: bb.sku, sku: bb.sku, stock: stockFor(bb.sku, 25, b.isHit ? 0 : 0.05), showroom: true }],
  } as Product;
}
const accessories: Product[] = [
  acc({ brand: 'wilson', name: 'Pro Overgrip (3)', slug: 'wilson-pro-overgrip', price: 349, isHit: true, popularity: 84, kind: 'overgrip', specs: { count: 3, thickness: '0.6 mm' }, tagline: P('Найпопулярніша обмотка у світі', 'The world’s most popular overgrip'), description: P('Тонка, липка, з відчуттям ручки. Міняйте кожні 8–10 годин гри.', 'Thin, tacky and true to the handle. Replace every 8–10 hours of play.'), look: { colors: ['#f2f0e8', '#f2f0e8', '#f2f0e8'] } }),
  acc({ brand: 'tecnifibre', name: 'Pro Contact (3)', slug: 'tecnifibre-pro-contact', price: 299, popularity: 54, kind: 'overgrip', specs: { count: 3, thickness: '0.6 mm' }, tagline: P('Суха обмотка для спітнілих рук', 'A dry grip for sweaty hands'), description: P('Вбирає вологу й не ковзає навіть у спеку.', 'Absorbs moisture and won’t slip even in the heat.'), look: { colors: ['#1c1f1e', '#1c1f1e', '#1c1f1e'] } }),
  acc({ brand: 'yonex', name: 'Super Grap Mix (3)', slug: 'yonex-super-grap-mix', price: 299, isNew: true, popularity: 50, createdAt: '2026-09-20', kind: 'overgrip', specs: { count: 3, thickness: '0.6 mm' }, tagline: P('Кольоровий мікс для настрою', 'A colourful mix for good vibes'), description: P('Класична Super Grap у трьох кольорах.', 'The classic Super Grap in three colours.'), look: { colors: ['#f2f0e8', '#d7f24a', '#1e4d3a'] } }),
  acc({ brand: 'babolat', name: 'Custom Damp (2)', slug: 'babolat-custom-damp', price: 199, popularity: 46, kind: 'dampener', specs: { count: 2 }, tagline: P('Тихіший удар, менше вібрації', 'A quieter hit, less vibration'), description: P('Силіконовий віброгасник, що легко ставиться між основними струнами.', 'A silicone dampener that fits easily between the mains.'), look: { colors: ['#d7f24a', '#1e4d3a'] } }),
  acc({ brand: 'head', name: 'Pro Damp (2)', slug: 'head-pro-damp', price: 159, popularity: 32, kind: 'dampener', specs: { count: 2 }, tagline: P('Подовжений «черв’як» для максимального гасіння', 'A long worm for maximum damping'), description: P('Довгий віброгасник проходить кілька струн і гасить більше вібрації.', 'A long dampener spans several strings to absorb more vibration.'), look: { colors: ['#f1efe8', '#c8653a'], style: 'worm' } }),
  acc({ brand: 'wilson', name: 'Wristband (2)', slug: 'wilson-wristband', price: 299, popularity: 40, kind: 'wristband', specs: { count: 2 }, tagline: P('Махрові напульсники', 'Terry wristbands'), description: P('Щільна махра тримає піт подалі від ручки.', 'Dense terry keeps sweat away from your grip.'), look: { color: '#f5f3ec', stripe: '#1e4d3a' } }),
  acc({ brand: 'nike', name: 'Dri-FIT Headband', slug: 'nike-dri-fit-headband', price: 349, popularity: 34, kind: 'headband', specs: { count: 1 }, tagline: P('Пов’язка, що не сповзає', 'A headband that stays put'), description: P('Еластична махра Dri-FIT для спекотних матчів.', 'Stretchy Dri-FIT terry for hot matches.'), look: { color: '#1e4d3a', head: true } }),
  acc({ brand: 'wilson', name: 'Steel Water Bottle 0.7 L', slug: 'wilson-steel-water-bottle', price: 599, popularity: 30, kind: 'bottle', specs: { volume: '0.7 L' }, tagline: P('Холодна вода до третього сету', 'Cold water until the third set'), description: P('Сталева пляшка з подвійними стінками тримає холод до 12 годин.', 'A double-walled steel bottle keeps water cold for up to 12 hours.'), look: { color: '#1e4d3a', band: '#d7f24a' } }),
  acc({ brand: 'babolat', name: 'Medium Towel', slug: 'babolat-medium-towel', price: 699, popularity: 28, kind: 'towel', specs: { size: '50 × 100 cm' }, tagline: P('Рушник для лавки біля корту', 'A towel for the courtside bench'), description: P('Бавовняна махра, що швидко вбирає воду.', 'Cotton terry that absorbs fast.'), look: { color: '#f5f3ec', stripe: '#1e4d3a' } }),
];

/* ---------- GIFT ---------- */
const giftBase = base({ brand: 'topspin', name: 'Подарунковий сертифікат', slug: 'topspin-gift-card', price: 1000, popularity: 60, tagline: P('Подарунок для того, хто грає', 'A gift for someone who plays'), description: P('Електронний сертифікат діє 12 місяців на всі товари й перетяжку — онлайн і в шоурумі. Код надсилаємо на email або в Telegram одразу після оплати.', 'An e-gift card valid for 12 months on all products and stringing — online and in the showroom. We send the code by email or Telegram right after payment.') }, 'gift', 'gift-card', 2);
const gift: Product = {
  ...giftBase,
  name: 'Gift Card',
  nameL10n: { uk: 'Подарунковий сертифікат', en: 'Gift card' },
  specs: { validity: 12 },
  variants: ['1000', '2000', '3000', '5000', '10000'].map((v) => ({ id: `${giftBase.sku}-${v}`, sku: `${giftBase.sku}-${v}`, size: v, stock: 999, showroom: true, price: Number(v) })),
} as Product;

/* ---------- NEW ARRIVALS ----------
 * Declared after everything else on purpose: SKUs are numbered in declaration order, so adding
 * products here never renumbers existing SKUs (stock overrides, CSV and BAS rows key on them). */
const newStrings: Product[] = [
  stringP({ brand: 'luxilon', name: 'Element 125 Reel 200 m', slug: 'luxilon-element-125-reel', price: 6799, isNew: true, popularity: 30, createdAt: '2026-12-11', material: 'poly', gauge: 1.25, length: 200, color: 'Bronze', colorHex: '#a8672e', reel: true, images: 1, play: { power: 6, control: 8, spin: 7, comfort: 8 }, tagline: P('Найм’якший поліестер у лінійці Luxilon', 'The softest polyester in the Luxilon range'), description: P('Ко-поліестер на технології Multi-Mono: відчуття й контроль поліестеру, але м’якше для руки — менше вібрації на ударі. Калібр 1.25 мм, бронзовий колір, виготовлено в Бельгії. 200 метрів — це близько 16 перетяжок: вигідно, якщо ви граєте кілька разів на тиждень або тренуєте групу.', 'A co-polyester built with Multi-Mono technology: polyester feel and control, but gentler on the arm with less vibration at impact. 1.25 mm gauge, bronze, made in Belgium. 200 metres is about 16 restrings — worth it if you play several times a week or coach a group.') }),
  stringP({ brand: 'solinco', name: 'Confidential Pink 120 Reel 200 m', slug: 'solinco-confidential-pink-120-reel', price: 5299, isNew: true, popularity: 30, createdAt: '2026-12-11', material: 'poly', gauge: 1.2, length: 200, color: 'Pink', colorHex: '#f0379b', reel: true, images: 1, play: { power: 6, control: 9, spin: 8, comfort: 6 }, tagline: P('Контроль, що довго тримає натяг', 'Control that holds its tension'), description: P('Ко-поліестер Solinco Confidential у яскраво-рожевому кольорі. Ця струна відома тим, що довго тримає натяг і дає точний контроль на повному замаху. Тонкий калібр 1.20 мм краще «чіпляє» м’яч і дає більше відчуття, але зношується швидше за 1.25 — для гравців, які не рвуть струни щотижня. 200 метрів — це близько 16 перетяжок.', 'Solinco Confidential co-polyester in bright pink. It is known for holding tension well and giving precise control on full swings. The thin 1.20 mm gauge bites the ball and adds feel, but wears faster than a 1.25 — for players who don’t break strings every week. 200 metres is about 16 restrings.') }),
];

/* New arrivals, December 2026 (product photos supplied by the shop). Prices are placeholders. */
const newArrivalsDec: Product[] = [
  racket({
    brand: 'babolat', name: 'Pure Drive Spectra Edition', price: 10499, isNew: true, popularity: 60, createdAt: '2026-12-11', images: 5,
    weight: 300, head: 100, balance: 32, length: 68.5, pattern: '16x19', ra: 71, beam: '23–26 mm', swing: 318, levels: ['amateur'],
    play: { power: 9, control: 6, spin: 7, comfort: 5 },
    tagline: P('Pure Drive у лімітованому покритті-хамелеоні', 'The Pure Drive in a limited colour-shift finish'),
    description: P(
      'Лімітована серія Spectra на рамі Pure Drive 11-го покоління: ті самі 300 г, головка 645 см², баланс 320 мм і малюнок 16×19, що й у звичайного Pure Drive 2025. Відрізняє її покриття-хамелеон: рама переливається синім, золотим і рожевим залежно від світла. Продається без струн — натягнемо будь-яку струну з каталогу в нашій майстерні.',
      'A limited Spectra edition of the 11th-generation Pure Drive: the same 300 g, 100 sq in head, 320 mm balance and 16×19 pattern as the regular Pure Drive 2025. What sets it apart is the colour-shift finish: the frame shimmers blue, gold and pink as the light changes. Sold unstrung — we will string it with any string from the catalogue in our workshop.',
    ),
  }),
  racket({
    brand: 'head', name: 'Gravity Tour Zverev', price: 10999, isNew: true, popularity: 60, createdAt: '2026-12-11', images: 6,
    weight: 305, head: 98, balance: 33, pattern: '16x19', ra: 59, beam: '22 mm', swing: 328, levels: ['advanced'],
    play: { power: 6, control: 9, spin: 8, comfort: 8 },
    tagline: P('Лімітована Gravity Tour у фіолетово-золотому дизайні', 'A limited Gravity Tour in purple and gold'),
    description: P(
      'Фірмова лімітована версія Gravity Tour Александра Звєрева у фіолетово-золотому дизайні. Характеристики ті самі, що й у Gravity Tour 2025: 305 г без струн, головка 98 кв. дюймів, відкритий малюнок 16×19 і дуже м’яка рама RA 59 з технологією Auxetic 2. Для гравців із довгим швидким замахом, яким потрібні контроль і відчуття м’яча.',
      'Alexander Zverev’s limited edition of the Gravity Tour, in a purple-and-gold design. The specs match the Gravity Tour 2025: 305 g unstrung, a 98 sq in head, an open 16×19 pattern and a very soft RA 59 frame with Auxetic 2. For players with long, fast swings who want control and feel.',
    ),
  }),
  stringP({ brand: 'signum', name: 'Poly Plasma 128 Reel 200 m', slug: 'signum-poly-plasma-128-reel', price: 4699, isNew: true, popularity: 30, createdAt: '2026-12-11', material: 'poly', gauge: 1.28, length: 200, color: 'Orange', colorHex: '#f07a1e', reel: true, images: 1, play: { power: 5, control: 9, spin: 7, comfort: 6 }, tagline: P('Найдовговічніша в лінійці Poly Plasma', 'The most durable Poly Plasma'), description: P('Ко-поліестер Signum Pro, виготовлений у Німеччині. Калібр 1.28 мм — найтовстіший у лінійці Poly Plasma, тому струна служить довше: контроль замість потужності, для гравців із сильним замахом, які часто рвуть струни. Помаранчевий колір. 200 метрів — це близько 16 перетяжок.', 'A Signum Pro co-polyester made in Germany. At 1.28 mm it is the thickest gauge in the Poly Plasma range, so it lasts longer: control over power, for hard swingers who break strings often. Orange. 200 metres is about 16 restrings.') }),
  stringP({ brand: 'yonex', name: 'Poly Tour Spin 125 Reel 200 m', slug: 'yonex-poly-tour-spin-125-reel', price: 6299, isNew: true, popularity: 30, createdAt: '2026-12-11', material: 'poly', gauge: 1.25, length: 200, color: 'Black', colorHex: '#1f2221', reel: true, images: 1, play: { power: 5, control: 8, spin: 9, comfort: 5 }, tagline: P('П’ять граней для обертання', 'Five edges for spin'), description: P('П’ятигранний ко-поліестер Yonex: гострі грані «чіпляють» м’яч і додають обертання. Жорстка струна з невисокою потужністю — для сильних гравців, які б’ють з повного замаху. Калібр 1.25 мм (16L), чорний колір, виготовлено в Японії. 200 метрів — це близько 16 перетяжок.', 'A five-sided Yonex co-polyester: the sharp edges bite the ball and add spin. A firm, low-powered string for strong players who swing out. 1.25 mm (16L), black, made in Japan. 200 metres is about 16 restrings.') }),
  stringP({ brand: 'yonex', name: 'Poly Tour Pro 125 Reel 200 m Blue', slug: 'yonex-poly-tour-pro-125-reel-blue', price: 6299, isNew: true, popularity: 30, createdAt: '2026-12-11', material: 'poly', gauge: 1.25, length: 200, color: 'Blue', colorHex: '#262a5c', reel: true, images: 1, play: { power: 5, control: 9, spin: 8, comfort: 7 }, tagline: P('Поліестер, м’якший для руки', 'A polyester that is kinder to the arm'), description: P('Ко-поліестер Yonex із серії Comfort: еластичніший за класичний поліестер, а покриття зменшує тертя між струнами, тож вони легше повертаються на місце й додають обертання. Калібр 1.25 мм (16L), темно-синій колір, виготовлено в Японії. 200 метрів — це близько 16 перетяжок.', 'A Yonex co-polyester from the Comfort range: more elastic than a classic polyester, with a coating that cuts friction between strings so they snap back and add spin. 1.25 mm (16L), dark blue, made in Japan. 200 metres is about 16 restrings.') }),
  stringP({ brand: 'yonex', name: 'Poly Tour Pro 125 Reel 200 m Yellow', slug: 'yonex-poly-tour-pro-125-reel-yellow', price: 6299, isNew: true, popularity: 30, createdAt: '2026-12-11', material: 'poly', gauge: 1.25, length: 200, color: 'Yellow', colorHex: '#e3ea1a', reel: true, images: 1, play: { power: 5, control: 9, spin: 8, comfort: 7 }, tagline: P('Поліестер, м’якший для руки', 'A polyester that is kinder to the arm'), description: P('Ко-поліестер Yonex із серії Comfort: еластичніший за класичний поліестер, а покриття зменшує тертя між струнами, тож вони легше повертаються на місце й додають обертання. Калібр 1.25 мм (16L), яскраво-жовтий колір, виготовлено в Японії. 200 метрів — це близько 16 перетяжок.', 'A Yonex co-polyester from the Comfort range: more elastic than a classic polyester, with a coating that cuts friction between strings so they snap back and add spin. 1.25 mm (16L), bright yellow, made in Japan. 200 metres is about 16 restrings.') }),
  stringP({ brand: 'solinco', name: 'Mach-10 125 Reel 200 m', slug: 'solinco-mach-10-125-reel', price: 4999, isNew: true, popularity: 30, createdAt: '2026-12-11', material: 'poly', gauge: 1.25, length: 200, color: 'Aqua', colorHex: '#22a9c4', reel: true, images: 1, play: { power: 8, control: 7, spin: 8, comfort: 8 }, tagline: P('Поліестер на потужність і комфорт', 'A polyester built for power and comfort'), description: P('Ко-поліестер Solinco, створений на потужність і комфорт: формула CloudFORM робить струну м’якшою без втрати контролю, а п’ять граней додають обертання. Для тих, кому бракує глибини удару або в кого чутлива рука. Калібр 1.25 мм (16L), бірюзовий колір, виготовлено на Тайвані. 200 метрів — це близько 16 перетяжок.', 'A Solinco co-polyester built for power and comfort: the CloudFORM formula softens the string without losing control, and five edges add spin. For players who need more depth or have a sensitive arm. 1.25 mm (16L), aqua, made in Taiwan. 200 metres is about 16 restrings.') }),
  stringP({ brand: 'babolat', name: 'XALT 130 Reel 200 m', slug: 'babolat-xalt-130-reel', price: 6999, isNew: true, popularity: 30, createdAt: '2026-12-11', material: 'multi', gauge: 1.3, length: 200, color: 'White', colorHex: '#efece0', reel: true, images: 1, play: { power: 8, control: 7, spin: 5, comfort: 9 }, tagline: P('Комфорт мультифіламенту з контролем', 'Multifilament comfort with control'), description: P('Мультифіламент Babolat: м’яке ядро з поліамідних волокон дає комфорт, а зовнішній шар зі скляними мікрокульками — більше контролю й довговічності, ніж у звичайного мультифіламенту. Гарний вибір, якщо поліестер здається жорстким або турбує лікоть. Калібр 1.30 мм (16), білий колір, виготовлено у Франції. 200 метрів — це близько 16 перетяжок.', 'A Babolat multifilament: a soft core of polyamide fibres for comfort, wrapped in a layer with glass micro-beads for more control and durability than a typical multi. A good choice if polyester feels harsh or your elbow complains. 1.30 mm (16), white, made in France. 200 metres is about 16 restrings.') }),
  stringP({ brand: 'babolat', name: 'RPM Team 125 Reel 200 m', slug: 'babolat-rpm-team-125-reel', price: 5299, isNew: true, popularity: 30, createdAt: '2026-12-11', material: 'poly', gauge: 1.25, length: 200, color: 'Black', colorHex: '#262928', reel: true, images: 1, play: { power: 5, control: 9, spin: 8, comfort: 6 }, tagline: P('М’якша версія RPM Blast', 'A softer take on RPM Blast'), description: P('Восьмигранний ко-поліестер низької щільності — м’якша й поблажливіша версія RPM Blast, яка при цьому служить так само довго. Контроль і обертання для гравців із довгим швидким замахом. Калібр 1.25 мм (17), чорний колір, виготовлено у Франції. 200 метрів — це близько 16 перетяжок.', 'An octagonal low-density co-polyester — a softer, more forgiving take on RPM Blast that lasts just as long. Control and spin for players with long, fast swings. 1.25 mm (17), black, made in France. 200 metres is about 16 restrings.') }),
  stringP({ brand: 'solinco', name: 'Hyper-G Round 125 Reel 200 m', slug: 'solinco-hyper-g-round-125-reel', price: 4899, isNew: true, popularity: 30, createdAt: '2026-12-11', material: 'poly', gauge: 1.25, length: 200, color: 'Green', colorHex: '#3fcf3a', reel: true, images: 1, play: { power: 6, control: 9, spin: 7, comfort: 7 }, tagline: P('Круглий Hyper-G: рівний відгук і гібриди', 'Round Hyper-G: a steady response, great in hybrids'), description: P('Круглий варіант Hyper-G: трохи м’якший і еластичніший за квадратний, з рівним передбачуваним відгуком, і добре тримає натяг. Обертання менше, ніж у класичного Hyper-G, зате кругла струна не «пиляє» інші — тому її часто ставлять у гібрид з мультифіламентом або жилою. Калібр 1.25 мм (16L), зелений колір, виготовлено на Тайвані. 200 метрів — це близько 16 перетяжок.', 'The round version of Hyper-G: slightly softer and more elastic than the square one, with a steady, predictable response, and it holds tension well. Less spin than the classic Hyper-G, but a round string will not saw through others — which is why it is a common pick for hybrids with a multifilament or gut. 1.25 mm (16L), green, made in Taiwan. 200 metres is about 16 restrings.') }),
  stringP({ brand: 'luxilon', name: 'ALU Power 130 Reel 200 m', slug: 'luxilon-alu-power-130-reel', price: 6299, isNew: true, popularity: 30, createdAt: '2026-12-11', material: 'poly', gauge: 1.3, length: 200, color: 'Silver', colorHex: '#a5abae', reel: true, images: 1, play: { power: 6, control: 9, spin: 7, comfort: 5 }, tagline: P('ALU Power у товщому калібрі 1.30', 'ALU Power in the thicker 1.30 gauge'), description: P('Той самий ALU Power з алюмінієвими волокнами — чітке відчуття й контроль на повному замаху, — але в товщому калібрі 1.30 мм (16). Довше служить, тож підійде тим, хто рве 1.25 надто швидко. Сріблястий колір, виготовлено в Бельгії. 200 метрів — це близько 16 перетяжок.', 'The same aluminium-infused ALU Power — crisp feel and control on full swings — in the thicker 1.30 mm (16) gauge. It lasts longer, so it suits players who go through 1.25 too fast. Silver, made in Belgium. 200 metres is about 16 restrings.') }),
  racket({
    brand: 'babolat', name: 'Pure Drive Team Spectra Edition', price: 9499, isNew: true, popularity: 60, createdAt: '2026-12-11', images: 3,
    weight: 285, head: 100, balance: 32, length: 68.5, pattern: '16x19', ra: 69, beam: '23–26 mm', swing: 308, levels: ['beginner', 'amateur'],
    play: { power: 8, control: 6, spin: 7, comfort: 6 },
    tagline: P('Легший Pure Drive у покритті-хамелеоні', 'A lighter Pure Drive in the colour-shift finish'),
    description: P(
      'Полегшена версія Pure Drive у лімітованому покритті Spectra, що переливається синім, золотим і рожевим залежно від світла. 285 г без струн, головка 645 см², баланс 320 мм і малюнок 16×19 — потужна ракетка, якою легко керувати. Підійде, якщо звичайний Pure Drive на 300 г здається важким. Рекомендований натяг — 20–24 кг; Babolat радить до неї струни RPM Team або XALT, обидві є в нашому каталозі. Продається без струн — натягнемо будь-яку струну в нашій майстерні.',
      'The lighter version of the Pure Drive in the limited Spectra finish, which shimmers blue, gold and pink as the light changes. 285 g unstrung, a 100 sq in head, 320 mm balance and a 16×19 pattern — a powerful racket that is easy to swing. A good fit if the regular 300 g Pure Drive feels heavy. Recommended tension is 20–24 kg; Babolat suggests RPM Team or XALT strings, both in our catalogue. Sold unstrung — we will string it in our workshop.',
    ),
  }),
];

export const seedProducts: Product[] = [...rackets, ...juniors, ...padels, ...strings, ...newStrings, ...newArrivalsDec, ...ballProducts, ...stageBalls, ...padelBalls, ...shoes, ...apparelP, ...bags, ...accessories, gift];
