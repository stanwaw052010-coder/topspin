'use client';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface CartSnap { name: string; brand: string; slug: string; image: string; label: string; price: number; type: string; maxQty: number }
export interface CartLine {
  key: string;
  productId: string;
  variantId: string;
  qty: number;
  stringing?: { stringId: string | null; tension: number; stringName?: string; stringPrice?: number };
  snap: CartSnap;
}

const keyOf = (l: Pick<CartLine, 'productId' | 'variantId' | 'stringing'>) => `${l.productId}|${l.variantId}|${l.stringing ? `${l.stringing.stringId}:${l.stringing.tension}` : ''}`;

interface CartState {
  lines: CartLine[];
  promo?: string;
  add: (l: Omit<CartLine, 'key'>) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => CartLine | undefined;
  restore: (l: CartLine) => void;
  setPromo: (code?: string) => void;
  clear: () => void;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      add: (l) =>
        set((s) => {
          const key = keyOf(l);
          const ex = s.lines.find((x) => x.key === key);
          if (ex) return { lines: s.lines.map((x) => (x.key === key ? { ...x, qty: Math.min(x.qty + l.qty, Math.max(1, l.snap.maxQty)), snap: l.snap } : x)) };
          return { lines: [...s.lines, { ...l, key }] };
        }),
      setQty: (key, qty) => set((s) => ({ lines: s.lines.map((x) => (x.key === key ? { ...x, qty: Math.max(1, Math.min(qty, Math.max(1, x.snap.maxQty))) } : x)) })),
      remove: (key) => {
        const l = get().lines.find((x) => x.key === key);
        set((s) => ({ lines: s.lines.filter((x) => x.key !== key) }));
        return l;
      },
      restore: (l) => set((s) => ({ lines: s.lines.some((x) => x.key === l.key) ? s.lines : [...s.lines, l] })),
      setPromo: (promo) => set({ promo }),
      clear: () => set({ lines: [], promo: undefined }),
    }),
    { name: 'ts-cart', version: 1, storage: createJSONStorage(() => localStorage), skipHydration: true },
  ),
);

export const cartCount = (lines: CartLine[]) => lines.reduce((a, l) => a + l.qty, 0);
export const cartSubtotal = (lines: CartLine[]) => lines.reduce((a, l) => a + (l.snap.price + (l.stringing?.stringPrice ?? 0)) * l.qty, 0);
