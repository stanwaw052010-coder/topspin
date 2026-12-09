'use client';
type Gtag = (...args: unknown[]) => void;
declare global {
  interface Window { gtag?: Gtag; fbq?: (...args: unknown[]) => void; dataLayer?: unknown[] }
}

const fbMap: Record<string, string> = { add_to_cart: 'AddToCart', begin_checkout: 'InitiateCheckout', purchase: 'Purchase', view_item: 'ViewContent', search: 'Search', generate_lead: 'Lead' };

/** GA4 + Meta Pixel event (no-op until consent is given and IDs are configured). */
export function track(event: string, params: Record<string, unknown> = {}) {
  if (typeof window === 'undefined') return;
  window.gtag?.('event', event, params);
  const fb = fbMap[event];
  if (fb && window.fbq) window.fbq('track', fb, { value: params.value, currency: params.currency });
}
