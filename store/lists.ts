'use client';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface ListsState {
  favorites: string[];
  compare: string[];
  compareGroup?: string;
  recent: string[];
  toggleFavorite: (id: string) => boolean;
  toggleCompare: (id: string, group: string) => 'added' | 'removed' | 'max' | 'replaced';
  clearCompare: () => void;
  pushRecent: (id: string) => void;
}

export const COMPARE_MAX = 4;

export const useLists = create<ListsState>()(
  persist(
    (set, get) => ({
      favorites: [],
      compare: [],
      recent: [],
      toggleFavorite: (id) => {
        const has = get().favorites.includes(id);
        set((s) => ({ favorites: has ? s.favorites.filter((x) => x !== id) : [id, ...s.favorites] }));
        return !has;
      },
      toggleCompare: (id, group) => {
        const s = get();
        if (s.compare.includes(id)) {
          set({ compare: s.compare.filter((x) => x !== id) });
          return 'removed';
        }
        if (s.compareGroup && s.compareGroup !== group && s.compare.length) {
          set({ compare: [id], compareGroup: group });
          return 'replaced';
        }
        if (s.compare.length >= COMPARE_MAX) return 'max';
        set({ compare: [...s.compare, id], compareGroup: group });
        return 'added';
      },
      clearCompare: () => set({ compare: [], compareGroup: undefined }),
      pushRecent: (id) => set((s) => ({ recent: [id, ...s.recent.filter((x) => x !== id)].slice(0, 12) })),
    }),
    { name: 'ts-lists', version: 1, storage: createJSONStorage(() => localStorage), skipHydration: true },
  ),
);
