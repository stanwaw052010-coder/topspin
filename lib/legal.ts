/**
 * Seller details for the legal pages. They are NOT invented: set them in the
 * environment before launch (see README). Until then the pages say so openly.
 */
export const SELLER = {
  name: process.env.SELLER_NAME || null, // e.g. "ФОП Прізвище Ім’я По батькові" or "ТОВ «…»"
  code: process.env.SELLER_CODE || null, // РНОКПП / ЄДРПОУ
  address: process.env.SELLER_ADDRESS || null,
};
export const LEGAL_UPDATED = '2026-12-01';

export type LegalSection = { id: string; title: string; body: (string | string[])[] };
