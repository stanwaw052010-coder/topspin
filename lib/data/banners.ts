import type { L10n } from '../types';

export interface Banner {
  id: string;
  title: L10n;
  text: L10n;
  cta: L10n;
  href: string;
  image: string;
  theme: 'court' | 'clay' | 'graphite' | 'ball';
  kicker: L10n;
  active: boolean;
  order: number;
  until?: string;
}

export const seedBanners: Banner[] = [
  {
    id: 'bn-season',
    kicker: { uk: 'Сезон 2027', en: 'Season 2027' },
    title: { uk: 'Нові рами вже на корті', en: 'New frames are on court' },
    text: { uk: 'Pro Staff v14, EZONE 2025 і Radical 2025 — у шоурумі та на тест-драйві.', en: 'Pro Staff v14, EZONE 2025 and Radical 2025 — in the showroom and ready to demo.' },
    cta: { uk: 'Дивитися новинки', en: 'See what’s new' },
    href: '/catalog/rackets?new=1',
    image: '/img/art/season-flatlay.webp',
    theme: 'court',
    active: true,
    order: 1,
  },
  {
    id: 'bn-sale',
    kicker: { uk: 'До −15%', en: 'Up to −15%' },
    title: { uk: 'Ракетки минулого сезону', en: 'Last season’s rackets' },
    text: { uk: 'Ті самі технології, ціна нижча. Перша перетяжка — все одно безкоштовна.', en: 'Same technology, lower price. First stringing is still free.' },
    cta: { uk: 'Обрати зі знижкою', en: 'Shop the sale' },
    href: '/promotions',
    image: '/img/p/head-extreme-mp-2024-1.webp',
    theme: 'clay',
    active: true,
    order: 2,
  },
  {
    id: 'bn-padel',
    kicker: { uk: 'Промокод PADEL15', en: 'Code PADEL15' },
    title: { uk: '−15% на все для паделу', en: '−15% on all padel gear' },
    text: { uk: 'Ракетки Bullpadel, Nox, Adidas, м’ячі й взуття — до кінця грудня.', en: 'Bullpadel, Nox and Adidas rackets, balls and shoes — until the end of December.' },
    cta: { uk: 'До паделу', en: 'Shop padel' },
    href: '/catalog/padel',
    image: '/img/art/padel-hero.webp',
    theme: 'graphite',
    active: true,
    order: 3,
    until: '2026-12-31',
  },
  {
    id: 'bn-gift',
    kicker: { uk: 'Подарунок для того, хто грає', en: 'A gift for someone who plays' },
    title: { uk: 'Сертифікати від 1 000 ₴', en: 'Gift cards from 1,000 ₴' },
    text: { uk: 'Діють 12 місяців на товари й перетяжку. Надсилаємо одразу після оплати.', en: 'Valid 12 months on gear and stringing. Sent right after payment.' },
    cta: { uk: 'Обрати номінал', en: 'Choose amount' },
    href: '/product/topspin-gift-card',
    image: '/img/art/gift-duo.webp',
    theme: 'ball',
    active: true,
    order: 4,
  },
];
