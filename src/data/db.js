/**
 * CHOMPO data gateway.
 *
 * The UI only imports this module — never localStorage or Supabase directly.
 * If the Supabase project is configured AND supabase/schema.sql has been run,
 * every menu change, order and status update syncs through Supabase realtime.
 * If the cloud tables are unavailable (first run, offline, missing schema) the
 * app transparently falls back to the local adapter so the demo never breaks.
 */
import localStorageAdapter from './localStorageAdapter';
import supabaseAdapter, { isSupabaseConfigured } from './supabaseAdapter';
import { STORAGE_KEYS } from '../config/constants';

let provider = null;
let providerPromise = null;
let backendMode = isSupabaseConfigured ? 'detecting' : 'local';

function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      window.setTimeout(() => reject(new Error('Cloud connection timed out')), ms);
    }),
  ]);
}

async function resolveProvider() {
  if (provider) return provider;
  if (!isSupabaseConfigured) {
    provider = localStorageAdapter;
    backendMode = 'local';
    return provider;
  }
  if (!providerPromise) {
    providerPromise = (async () => {
      try {
        // A menu read verifies the schema, key permissions and network in one go.
        await withTimeout(supabaseAdapter.getMenu(), 4500);
        provider = supabaseAdapter;
        backendMode = 'supabase';
      } catch {
        provider = localStorageAdapter;
        backendMode = 'local';
      }
      return provider;
    })();
  }
  return providerPromise;
}

function callThrough(method) {
  return async (...args) => {
    const backend = await resolveProvider();
    return backend[method](...args);
  };
}

function subscribeThrough(collection, callback) {
  let active = true;
  let unsubscribe = null;
  resolveProvider().then((backend) => {
    if (!active) return;
    unsubscribe = backend.subscribe(collection, callback);
  });
  return () => {
    active = false;
    if (unsubscribe) unsubscribe();
  };
}

const DB = {
  getMenu: callThrough('getMenu'),
  saveMenu: callThrough('saveMenu'),
  upsertItem: callThrough('upsertItem'),
  deleteItem: callThrough('deleteItem'),
  getOrders: callThrough('getOrders'),
  addOrder: callThrough('addOrder'),
  updateOrder: callThrough('updateOrder'),
  replaceOrders: callThrough('replaceOrders'),
  getSettings: callThrough('getSettings'),
  saveSettings: callThrough('saveSettings'),
  nextToken: callThrough('nextToken'),
  getHeldBills: callThrough('getHeldBills'),
  saveHeldBills: callThrough('saveHeldBills'),
  subscribe: subscribeThrough,

  async clearTodayOrders() {
    const backend = await resolveProvider();
    return backend.clearTodayOrders();
  },

  async resetAllData() {
    const backend = await resolveProvider();
    const result = await backend.resetAllData();
    // Cart and favourites are intentionally client-local; wipe them on reset
    // regardless of which data provider is active.
    try {
      window.localStorage.removeItem(STORAGE_KEYS.cart);
      window.localStorage.removeItem(STORAGE_KEYS.favourites);
      window.localStorage.removeItem(STORAGE_KEYS.ui);
    } catch {
      // In private-mode storage this is already best-effort.
    }
    return result;
  },

  async getBackendInfo() {
    try {
      await resolveProvider();
    } catch {
      backendMode = 'local';
    }
    return {
      mode: backendMode,
      label: backendMode === 'supabase' ? 'Supabase cloud' : 'Local demo',
      cloudConfigured: isSupabaseConfigured,
    };
  },
};

export { isSupabaseConfigured };
export default DB;
