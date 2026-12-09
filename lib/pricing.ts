/** Shared commerce rules (client + server). The server re-validates everything. */
export const FREE_SHIPPING_FROM = 3000;
export const STRINGING_LABOR = 250;
export const STRINGING_EXPRESS = 150;
export const COACH_DISCOUNT = 0.1;
export const CASHBACK = 0.03;
export const MAX_BONUS_SHARE = 0.2;
export const DEFAULT_TENSION = 23;

export type DeliveryMethod = 'np_branch' | 'np_locker' | 'np_courier' | 'ukrposhta' | 'kyiv_courier' | 'pickup';
export type PaymentMethod = 'card' | 'applepay' | 'parts' | 'cod' | 'invoice' | 'showroom';

export const deliveryMethods: DeliveryMethod[] = ['np_branch', 'np_locker', 'np_courier', 'ukrposhta', 'kyiv_courier', 'pickup'];
export const paymentMethods: PaymentMethod[] = ['card', 'applepay', 'parts', 'cod', 'invoice', 'showroom'];
export const onlinePayments: PaymentMethod[] = ['card', 'applepay', 'parts'];

/** Estimated carrier tariffs (UAH). Replaced by Nova Poshta API price when the key is configured. */
export function deliveryCost(method: DeliveryMethod, subtotal: number) {
  if (method === 'pickup') return 0;
  if (subtotal >= FREE_SHIPPING_FROM) return 0;
  switch (method) {
    case 'np_branch': return 90;
    case 'np_locker': return 80;
    case 'np_courier': return 140;
    case 'ukrposhta': return 60;
    case 'kyiv_courier': return 150;
  }
}

export function paymentsFor(method: DeliveryMethod): PaymentMethod[] {
  if (method === 'pickup') return ['card', 'applepay', 'parts', 'showroom', 'invoice'];
  if (method === 'ukrposhta' || method === 'kyiv_courier') return ['card', 'applepay', 'parts', 'cod', 'invoice'];
  return ['card', 'applepay', 'parts', 'cod', 'invoice'];
}

export function coachPrice(price: number) {
  return Math.round((price * (1 - COACH_DISCOUNT)) / 10) * 10 - 1;
}

export function bonusFor(total: number) {
  return Math.floor(total * CASHBACK);
}

export const kgToLb = (kg: number) => Math.round(kg * 2.20462);
