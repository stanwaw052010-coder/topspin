export const CONTACTS = {
  phone: '+380 67 123-45-67',
  phoneHref: 'tel:+380671234567',
  email: 'hello@topspin.ua',
  telegram: 'https://t.me/topspin_ua',
  telegramHandle: '@topspin_ua',
  instagram: 'https://instagram.com/topspin.ua',
  instagramHandle: '@topspin.ua',
  viber: 'viber://chat?number=%2B380671234567',
  mapsRoute: 'https://www.google.com/maps/dir/?api=1&destination=%D0%9A%D0%B8%D1%97%D0%B2%2C%20%D0%90%D0%BD%D1%82%D0%BE%D0%BD%D0%BE%D0%B2%D0%B8%D1%87%D0%B0%2C%2048',
  geo: { lat: 50.4337, lng: 30.5137 },
} as const;

export const telegramWith = (text: string) => `${CONTACTS.telegram}?text=${encodeURIComponent(text)}`;
