import 'server-only';

/** Single source of truth for which external services are connected. */
export interface IntegrationStatus {
  id: 'liqpay' | 'monobank' | 'parts' | 'novaposhta' | 'telegram' | 'email' | 'bas' | 'instagram' | 'ga4' | 'pixel';
  name: string;
  configured: boolean;
  env: string[];
  purpose: { uk: string; en: string };
  docs: string;
}

const has = (...keys: string[]) => keys.every((k) => !!process.env[k] && process.env[k]!.trim() !== '');

export function integrations(): IntegrationStatus[] {
  return [
    { id: 'liqpay', name: 'LiqPay', configured: has('LIQPAY_PUBLIC_KEY', 'LIQPAY_PRIVATE_KEY'), env: ['LIQPAY_PUBLIC_KEY', 'LIQPAY_PRIVATE_KEY'], purpose: { uk: 'Онлайн-оплата карткою, Apple Pay, Google Pay', en: 'Card, Apple Pay and Google Pay payments' }, docs: 'https://www.liqpay.ua/documentation/api/aquiring/checkout/doc' },
    { id: 'monobank', name: 'monobank acquiring', configured: has('MONO_TOKEN'), env: ['MONO_TOKEN'], purpose: { uk: 'Альтернативний платіжний шлюз (plata by mono)', en: 'Alternative payment gateway (plata by mono)' }, docs: 'https://api.monobank.ua/docs/acquiring.html' },
    { id: 'parts', name: 'Оплата частинами (ПриватБанк / monobank)', configured: false, env: ['PRIVAT_PP_STORE_ID', 'PRIVAT_PP_PASSWORD', 'MONO_PARTS_STORE_ID', 'MONO_PARTS_SECRET'], purpose: { uk: 'Розстрочка до 10 платежів — потрібен договір з банком і окреме API', en: 'Up to 10 instalments — requires a bank agreement and separate API' }, docs: 'https://api.privatbank.ua/#p24/paymentParts' },
    { id: 'novaposhta', name: 'Нова пошта API 2.0', configured: has('NP_API_KEY'), env: ['NP_API_KEY', 'NP_SENDER_CITY_REF'], purpose: { uk: 'Пошук міст і відділень, розрахунок вартості доставки, ТТН', en: 'City & branch lookup, shipping cost, waybills' }, docs: 'https://developers.novaposhta.ua/' },
    { id: 'telegram', name: 'Telegram Bot', configured: has('TELEGRAM_BOT_TOKEN', 'TELEGRAM_CHAT_ID'), env: ['TELEGRAM_BOT_TOKEN', 'TELEGRAM_CHAT_ID'], purpose: { uk: 'Миттєві сповіщення менеджерам про замовлення, записи й заявки', en: 'Instant staff alerts for orders, bookings and leads' }, docs: 'https://core.telegram.org/bots/api#sendmessage' },
    { id: 'email', name: 'Email (Resend)', configured: has('RESEND_API_KEY', 'EMAIL_FROM'), env: ['RESEND_API_KEY', 'EMAIL_FROM'], purpose: { uk: 'Листи-підтвердження клієнтам', en: 'Customer confirmation emails' }, docs: 'https://resend.com/docs/api-reference/emails/send-email' },
    { id: 'bas', name: 'BAS / 1С', configured: has('BAS_SYNC_URL', 'BAS_SYNC_TOKEN'), env: ['BAS_SYNC_URL', 'BAS_SYNC_TOKEN', 'CRON_SECRET'], purpose: { uk: 'Щогодинна синхронізація залишків і цін', en: 'Hourly stock and price sync' }, docs: '/admin/integrations' },
    { id: 'instagram', name: 'Instagram Graph API', configured: has('INSTAGRAM_TOKEN'), env: ['INSTAGRAM_TOKEN'], purpose: { uk: 'Стрічка @topspin.ua на головній', en: '@topspin.ua feed on the home page' }, docs: 'https://developers.facebook.com/docs/instagram-platform' },
    { id: 'ga4', name: 'Google Analytics 4', configured: has('NEXT_PUBLIC_GA_ID'), env: ['NEXT_PUBLIC_GA_ID'], purpose: { uk: 'Аналітика й e-commerce події (після згоди на cookie)', en: 'Analytics & e-commerce events (after cookie consent)' }, docs: 'https://developers.google.com/analytics/devguides/collection/ga4/ecommerce' },
    { id: 'pixel', name: 'Meta Pixel', configured: has('NEXT_PUBLIC_META_PIXEL_ID'), env: ['NEXT_PUBLIC_META_PIXEL_ID'], purpose: { uk: 'Реклама в Instagram і Facebook (після згоди на cookie)', en: 'Instagram & Facebook ads (after cookie consent)' }, docs: 'https://developers.facebook.com/docs/meta-pixel' },
  ];
}

export const isConfigured = (id: IntegrationStatus['id']) => integrations().find((i) => i.id === id)?.configured ?? false;

/** Which online payment gateway will be used (LiqPay preferred). */
export function paymentGateway(): 'liqpay' | 'monobank' | null {
  if (isConfigured('liqpay')) return 'liqpay';
  if (isConfigured('monobank')) return 'monobank';
  return null;
}
