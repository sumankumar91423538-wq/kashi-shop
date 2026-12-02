import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { STORAGE_KEYS } from '../config/constants';

const safeStorage = {
  getItem: (name) => {
    try {
      return window.localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      window.localStorage.setItem(name, value);
    } catch {
      // Session-only fallback.
    }
  },
  removeItem: (name) => {
    try {
      window.localStorage.removeItem(name);
    } catch {
      // Ignore.
    }
  },
};

export const useFavStore = create(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (id) => {
        if (!id) return;
        set((state) => ({
          ids: state.ids.includes(id)
            ? state.ids.filter((entry) => entry !== id)
            : [...state.ids, id],
        }));
      },
      remove: (id) => set((state) => ({ ids: state.ids.filter((entry) => entry !== id) })),
      clear: () => set({ ids: [] }),
      isFavourite: (id) => get().ids.includes(id),
    }),
    {
      name: STORAGE_KEYS.favourites,
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      partialize: (state) => ({ ids: state.ids }),
    },
  ),
);
