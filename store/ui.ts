'use client';
import { create } from 'zustand';

export interface Toast { id: number; text: string; tone?: 'default' | 'success' | 'error'; action?: { label: string; run: () => void }; href?: { label: string; to: string } }

export interface SessionUser { id: string; name: string; email: string; phone: string; city: string; role: string; bonus: number }

interface UIState {
  cartOpen: boolean;
  searchOpen: boolean;
  menuOpen: boolean;
  hydrated: boolean;
  toasts: Toast[];
  user: SessionUser | null;
  userLoaded: boolean;
  bump: number;
  set: (p: Partial<Pick<UIState, 'cartOpen' | 'searchOpen' | 'menuOpen' | 'hydrated' | 'user' | 'userLoaded'>>) => void;
  toast: (t: Omit<Toast, 'id'>) => void;
  dismiss: (id: number) => void;
  bumpCart: () => void;
}

let tid = 0;
export const useUI = create<UIState>()((set) => ({
  cartOpen: false,
  searchOpen: false,
  menuOpen: false,
  hydrated: false,
  toasts: [],
  user: null,
  userLoaded: false,
  bump: 0,
  set: (p) => set(p),
  toast: (t) => {
    const id = ++tid;
    set((s) => ({ toasts: [...s.toasts.slice(-2), { ...t, id }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })), 5200);
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })),
  bumpCart: () => set((s) => ({ bump: s.bump + 1 })),
}));
