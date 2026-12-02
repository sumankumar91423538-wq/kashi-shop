import { create } from 'zustand';

export const useUIStore = create((set) => ({
  menuOpen: false,
  cartOpen: false,
  activeAdminTab: 'orders',
  scannedTable: '',
  setMenuOpen: (open) => set({ menuOpen: Boolean(open) }),
  setCartOpen: (open) => set({ cartOpen: Boolean(open) }),
  setActiveAdminTab: (tab) => set({ activeAdminTab: tab }),
  setScannedTable: (table) => set({ scannedTable: String(table || '') }),
}));
