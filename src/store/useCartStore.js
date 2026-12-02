import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { MAX_ITEM_QTY, STORAGE_KEYS } from '../config/constants';

// Zustand can throw in private mode / when quota is exhausted. Swallow those
// storage errors so the current session still behaves normally.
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
      // Ignore private-mode restrictions.
    }
  },
};

const initialCustomer = {
  name: '',
  phone: '',
  tableNote: '',
  tableNumber: '',
  orderType: 'takeaway',
};

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      customer: initialCustomer,
      lastOrderToken: '',

      addItem: (item, quantity = 1) => {
        if (!item?.id) return;
        set((state) => {
          const existing = state.items.find((entry) => entry.id === item.id);
          if (existing) {
            return {
              items: state.items.map((entry) =>
                entry.id === item.id
                  ? {
                      ...entry,
                      name: item.name || entry.name,
                      price: Number(item.price) >= 0 ? Number(item.price) : entry.price,
                      qty: Math.min(MAX_ITEM_QTY, entry.qty + quantity),
                    }
                  : entry,
              ),
            };
          }
          return {
            items: [
              ...state.items,
              {
                id: String(item.id),
                name: String(item.name || 'Dish'),
                price: Math.max(0, Number(item.price) || 0),
                qty: Math.min(MAX_ITEM_QTY, Math.max(1, Number(quantity) || 1)),
              },
            ],
          };
        });
      },

      removeItem: (id) => {
        set((state) => ({ items: state.items.filter((entry) => entry.id !== id) }));
      },

      setQty: (id, qty) => {
        const nextQty = Math.round(Number(qty) || 0);
        if (nextQty <= 0) {
          get().removeItem(id);
          return;
        }
        set((state) => ({
          items: state.items.map((entry) =>
            entry.id === id ? { ...entry, qty: Math.min(MAX_ITEM_QTY, nextQty) } : entry,
          ),
        }));
      },

      bumpQty: (id, delta) => {
        const current = get().items.find((entry) => entry.id === id);
        if (!current) return;
        get().setQty(id, Math.min(MAX_ITEM_QTY, current.qty + delta));
      },

      clearCart: ({ keepCustomer = true } = {}) => {
        set((state) => ({
          items: [],
          customer: keepCustomer ? state.customer : initialCustomer,
        }));
      },

      setCustomer: (patch) => {
        set((state) => ({
          customer: {
            ...state.customer,
            ...patch,
          },
        }));
      },

      setLastOrder: (token) => set({ lastOrderToken: String(token || '') }),
      resetCart: () => set({ items: [], customer: initialCustomer, lastOrderToken: '' }),
    }),
    {
      name: STORAGE_KEYS.cart,
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      partialize: (state) => ({
        items: state.items,
        customer: state.customer,
        lastOrderToken: state.lastOrderToken,
      }),
    },
  ),
);
