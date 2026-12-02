import { DEFAULT_SETTINGS, STORAGE_KEYS, MAX_ITEM_QTY } from '../config/constants';
import { istDateKey } from '../utils/format';
import { createSeedMenu } from './seedMenu';

/**
 * localStorage adapter — the only module that reads/writes POS collections.
 *
 * Public interface:
 *   getMenu, saveMenu, upsertItem, deleteItem,
 *   getOrders, addOrder, updateOrder, replaceOrders,
 *   getSettings, saveSettings, nextToken,
 *   subscribe(collection, callback),
 *   getHeldBills, saveHeldBills,
 *   clearTodayOrders, resetAllData
 *
 * Cross-tab sync uses the native `storage` event, with a BroadcastChannel
 * mirror for browsers/contexts where storage events are unreliable.
 */

const COLLECTIONS = {
  menu: STORAGE_KEYS.menu,
  orders: STORAGE_KEYS.orders,
  settings: STORAGE_KEYS.settings,
  counter: STORAGE_KEYS.counter,
  held: STORAGE_KEYS.held,
};

const KEY_TO_COLLECTION = Object.fromEntries(
  Object.entries(COLLECTIONS).map(([collection, key]) => [key, collection]),
);

const subscribers = new Map(Object.keys(COLLECTIONS).map((name) => [name, new Set()]));
const memoryFallback = new Map();
let localStorageWorks = testLocalStorage();
let hasInitialised = false;

function testLocalStorage() {
  if (typeof window === 'undefined') return false;
  try {
    const testKey = '__chompo_storage_test__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

function clone(value) {
  if (typeof structuredClone === 'function') return structuredClone(value);
  return JSON.parse(JSON.stringify(value));
}

function readRaw(key) {
  if (localStorageWorks) {
    try {
      const value = window.localStorage.getItem(key);
      if (value !== null) return value;
    } catch {
      localStorageWorks = false;
    }
  }
  return memoryFallback.has(key) ? memoryFallback.get(key) : null;
}

function writeRaw(key, value, { broadcast = true } = {}) {
  const serialized = JSON.stringify(value);
  memoryFallback.set(key, serialized);
  if (localStorageWorks) {
    try {
      window.localStorage.setItem(key, serialized);
    } catch {
      localStorageWorks = false;
    }
  }

  const collection = KEY_TO_COLLECTION[key];
  if (broadcast && collection) {
    notifySubscribers(collection);
    broadcastChange(collection, key);
  }
}

function readJSON(key, fallback) {
  const raw = readRaw(key);
  if (raw === null) return clone(fallback);
  try {
    return JSON.parse(raw);
  } catch {
    return clone(fallback);
  }
}

const safeArray = (value) => (Array.isArray(value) ? value : []);

function createId() {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
  } catch {
    // Older file:// contexts can block crypto helpers — fall through.
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function normalizeSettings(input = {}) {
  const merged = { ...DEFAULT_SETTINGS, ...(input || {}) };
  const tax = Number(merged.taxPercent);
  const rawShopName = String(merged.shopName || '').trim();
  const shopName =
    !rawShopName || rawShopName.toUpperCase() === 'CHOMPO'
      ? DEFAULT_SETTINGS.shopName
      : rawShopName.slice(0, 60);
  return {
    ...merged,
    shopName,
    tagline: String(merged.tagline || '').slice(0, 90),
    heroHeadline: String(merged.heroHeadline || DEFAULT_SETTINGS.heroHeadline).slice(0, 90),
    address: String(merged.address || '').slice(0, 180),
    phone: String(merged.phone || '').slice(0, 20),
    gstin: String(merged.gstin || '').slice(0, 20),
    pin: /^\d{4}$/.test(String(merged.pin)) ? String(merged.pin) : DEFAULT_SETTINGS.pin,
    staffPin: /^\d{4}$/.test(String(merged.staffPin))
      ? String(merged.staffPin)
      : DEFAULT_SETTINGS.staffPin,
    soundOn: Boolean(merged.soundOn),
    repeatAlerts: merged.repeatAlerts !== false,
    receiptWidth: String(merged.receiptWidth) === '58' ? '58' : '80',
    upiId: String(merged.upiId || '').slice(0, 80),
    taxPercent: Number.isFinite(tax) ? Math.min(50, Math.max(0, tax)) : 0,
  };
}

function normalizeMenuItem(input = {}) {
  const price = Number(input.price);
  return {
    id: String(input.id || createId()),
    name: String(input.name || 'Untitled dish').trim().slice(0, 70),
    category: String(input.category || 'Specials').trim().slice(0, 40),
    description: String(input.description || '').trim().slice(0, 160),
    price: Number.isFinite(price) && price > 0 ? Math.round(price * 100) / 100 : 1,
    image: String(input.image || '').trim().slice(0, 800),
    available: input.available !== false,
    veg: input.veg !== false,
    rating: Math.min(5, Math.max(1, Number(input.rating) || 4.4)),
    prepTime: String(input.prepTime || '10-15 min').slice(0, 20),
    createdAt: input.createdAt || new Date().toISOString(),
  };
}

function normalizeOrderItem(item = {}) {
  const qty = Math.max(1, Math.min(MAX_ITEM_QTY, Math.round(Number(item.qty) || 1)));
  const price = Math.max(0, Number(item.price) || 0);
  return {
    id: String(item.id || createId()),
    name: String(item.name || 'Dish').slice(0, 80),
    price,
    qty,
  };
}

function normalizeTableNumber(input = {}) {
  const direct = String(input.tableNumber || '').replace(/\D/g, '').slice(0, 3);
  if (direct) return direct;
  const match = String(input.tableNote || '').match(/table\s*(\d{1,3})/i);
  return match ? match[1] : '';
}

function normalizeOrder(input = {}) {
  const items = safeArray(input.items).map(normalizeOrderItem);
  const stamp = new Date().toISOString();
  return {
    id: String(input.id || createId()),
    token: String(input.token || ''),
    customerName: String(input.customerName || 'Walk-in guest').slice(0, 60),
    phone: String(input.phone || '').slice(0, 20),
    orderType: ['dine-in', 'takeaway', 'walk-in'].includes(input.orderType)
      ? input.orderType
      : 'takeaway',
    tableNote: String(input.tableNote || '').slice(0, 120),
    tableNumber: normalizeTableNumber(input),
    items,
    subtotal: Math.max(0, Number(input.subtotal) || 0),
    tax: Math.max(0, Number(input.tax) || 0),
    discount: Math.max(0, Number(input.discount) || 0),
    tip: Math.max(0, Number(input.tip) || 0),
    total: Math.max(0, Number(input.total) || 0),
    status: ['pending', 'preparing', 'ready', 'completed', 'cancelled'].includes(input.status)
      ? input.status
      : 'pending',
    source: input.source === 'counter' ? 'counter' : 'customer',
    paymentMode: String(input.paymentMode || 'Pay at Counter').slice(0, 40),
    paymentStatus: input.paymentStatus === 'paid' ? 'paid' : 'pending',
    createdAt: input.createdAt || stamp,
    updatedAt: input.updatedAt || stamp,
  };
}

function readMenu() {
  const data = readJSON(COLLECTIONS.menu, createSeedMenu());
  return safeArray(data).map(normalizeMenuItem);
}

function readOrders() {
  return safeArray(readJSON(COLLECTIONS.orders, [])).map(normalizeOrder);
}

function readSettings() {
  return normalizeSettings(readJSON(COLLECTIONS.settings, DEFAULT_SETTINGS));
}

function readHeld() {
  return safeArray(readJSON(COLLECTIONS.held, []));
}

function initialise() {
  if (hasInitialised) return;
  hasInitialised = true;
  try {
    if (readRaw(COLLECTIONS.menu) === null) writeRaw(COLLECTIONS.menu, createSeedMenu(), { broadcast: false });
    if (readRaw(COLLECTIONS.orders) === null) writeRaw(COLLECTIONS.orders, [], { broadcast: false });
    if (readRaw(COLLECTIONS.settings) === null) writeRaw(COLLECTIONS.settings, DEFAULT_SETTINGS, { broadcast: false });
    if (readRaw(COLLECTIONS.counter) === null) writeRaw(COLLECTIONS.counter, 101, { broadcast: false });
    if (readRaw(COLLECTIONS.held) === null) writeRaw(COLLECTIONS.held, [], { broadcast: false });
  } catch {
    // The memory fallback already keeps a working copy.
  }
}

function notifySubscribers(collection) {
  const set = subscribers.get(collection);
  if (!set || !set.size) return;
  let data;
  if (collection === 'menu') data = readMenu();
  else if (collection === 'orders') data = readOrders();
  else if (collection === 'settings') data = readSettings();
  else if (collection === 'held') data = readHeld();
  else data = readJSON(COLLECTIONS[collection], null);
  Array.from(set).forEach((callback) => {
    try {
      callback(clone(data));
    } catch {
      // A broken consumer must not stop other subscribers.
    }
  });
}

let syncChannel = null;
if (typeof window !== 'undefined') {
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      syncChannel = new BroadcastChannel('chompo-pos-sync');
      syncChannel.addEventListener('message', (event) => {
        const collection = event.data?.collection;
        if (collection && subscribers.has(collection)) notifySubscribers(collection);
      });
    }
  } catch {
    syncChannel = null;
  }

  window.addEventListener('storage', (event) => {
    if (!event.key) return;
    const collection = KEY_TO_COLLECTION[event.key];
    if (collection) notifySubscribers(collection);
  });
}

function broadcastChange(collection, key) {
  try {
    syncChannel?.postMessage({ collection, key, at: Date.now() });
  } catch {
    // Storage event remains the fallback.
  }
}

// Token allocation is serialised with the Web Locks API when available. This
// prevents two tabs from picking up the same ORD token at the same moment.
let fallbackQueue = Promise.resolve();
async function withTokenLock(task) {
  if (typeof navigator !== 'undefined' && navigator.locks?.request) {
    try {
      return await navigator.locks.request('chompo-token-lock', { mode: 'exclusive' }, task);
    } catch {
      // Fall through to in-page serialisation.
    }
  }
  const run = fallbackQueue.then(task, task);
  fallbackQueue = run.catch(() => {});
  return run;
}

function allocateToken(usedTokens) {
  let counter = Number(readRaw(COLLECTIONS.counter));
  if (!Number.isFinite(counter) || counter < 101) counter = 101;
  let token = `ORD-${counter}`;
  while (usedTokens.has(token)) {
    counter += 1;
    token = `ORD-${counter}`;
  }
  writeRaw(COLLECTIONS.counter, counter + 1, { broadcast: false });
  return token;
}

function ensureCounterAhead(token) {
  const match = /^ORD-(\d+)$/.exec(String(token || ''));
  if (!match) return;
  const numeric = Number(match[1]);
  const current = Number(readRaw(COLLECTIONS.counter));
  if (!Number.isFinite(current) || current <= numeric) {
    writeRaw(COLLECTIONS.counter, numeric + 1, { broadcast: false });
  }
}

const adapter = {
  async getMenu() {
    initialise();
    return clone(readMenu());
  },

  async saveMenu(menu) {
    if (!Array.isArray(menu)) throw new Error('Menu must be an array');
    const clean = menu.map(normalizeMenuItem);
    writeRaw(COLLECTIONS.menu, clean);
    return clone(clean);
  },

  async upsertItem(item) {
    const menu = readMenu();
    const current = item?.id ? menu.find((entry) => entry.id === item.id) : null;
    const nextItem = normalizeMenuItem({
      ...current,
      ...item,
      id: current?.id || item?.id || createId(),
      createdAt: current?.createdAt || item?.createdAt || new Date().toISOString(),
    });
    const nextMenu = current
      ? menu.map((entry) => (entry.id === nextItem.id ? nextItem : entry))
      : [...menu, nextItem];
    writeRaw(COLLECTIONS.menu, nextMenu);
    return clone(nextItem);
  },

  async deleteItem(id) {
    const menu = readMenu();
    const nextMenu = menu.filter((entry) => entry.id !== id);
    writeRaw(COLLECTIONS.menu, nextMenu);
    return true;
  },

  async getOrders() {
    initialise();
    return clone(readOrders());
  },

  async addOrder(order) {
    if (!order || !Array.isArray(order.items) || order.items.length === 0) {
      throw new Error('An order needs at least one item');
    }
    initialise();
    return withTokenLock(async () => {
      const orders = readOrders();
      const used = new Set(orders.map((entry) => entry.token));
      let token = String(order.token || '');
      if (!token || used.has(token)) {
        token = allocateToken(used);
      } else {
        ensureCounterAhead(token);
      }
      const candidate = normalizeOrder({ ...order, token });
      const nextOrders = [candidate, ...orders];
      writeRaw(COLLECTIONS.orders, nextOrders);
      return clone(candidate);
    });
  },

  async updateOrder(id, patch) {
    const orders = readOrders();
    let updated = null;
    const nextOrders = orders.map((order) => {
      if (order.id !== id) return order;
      updated = normalizeOrder({
        ...order,
        ...patch,
        id: order.id,
        token: order.token,
        createdAt: order.createdAt,
        updatedAt: new Date().toISOString(),
      });
      return updated;
    });
    if (!updated) return null;
    writeRaw(COLLECTIONS.orders, nextOrders);
    return clone(updated);
  },

  async replaceOrders(orders) {
    const clean = safeArray(orders).map(normalizeOrder);
    writeRaw(COLLECTIONS.orders, clean);
    return clone(clean);
  },

  async getSettings() {
    initialise();
    return clone(readSettings());
  },

  async saveSettings(patch) {
    const current = readSettings();
    const next = normalizeSettings({ ...current, ...(patch || {}) });
    writeRaw(COLLECTIONS.settings, next);
    return clone(next);
  },

  async nextToken() {
    initialise();
    return withTokenLock(async () => {
      const orders = readOrders();
      return allocateToken(new Set(orders.map((entry) => entry.token)));
    });
  },

  async getHeldBills() {
    initialise();
    return clone(readHeld());
  },

  async saveHeldBills(bills) {
    const clean = safeArray(bills);
    writeRaw(COLLECTIONS.held, clean);
    return clone(clean);
  },

  async clearTodayOrders() {
    const orders = await adapter.getOrders();
    const today = istDateKey(new Date());
    const remaining = orders.filter((order) => istDateKey(order.createdAt) !== today);
    writeRaw(COLLECTIONS.orders, remaining);
    return true;
  },

  async resetAllData() {
    const defaults = normalizeSettings(DEFAULT_SETTINGS);
    writeRaw(COLLECTIONS.menu, createSeedMenu());
    writeRaw(COLLECTIONS.orders, []);
    writeRaw(COLLECTIONS.settings, defaults);
    writeRaw(COLLECTIONS.counter, 101, { broadcast: false });
    writeRaw(COLLECTIONS.held, []);
    try {
      window.localStorage.removeItem(STORAGE_KEYS.cart);
      window.localStorage.removeItem(STORAGE_KEYS.favourites);
      window.localStorage.removeItem(STORAGE_KEYS.ui);
    } catch {
      // In-memory fallback still deploys the reset.
    }
    memoryFallback.delete(STORAGE_KEYS.cart);
    memoryFallback.delete(STORAGE_KEYS.favourites);
    memoryFallback.delete(STORAGE_KEYS.ui);
    ['menu', 'orders', 'settings', 'held'].forEach(notifySubscribers);
    return true;
  },

  subscribe(collection, callback) {
    if (!subscribers.has(collection) || typeof callback !== 'function') return () => {};
    initialise();
    const set = subscribers.get(collection);
    set.add(callback);

    // Immediate snapshot.
    let data;
    if (collection === 'menu') data = readMenu();
    else if (collection === 'orders') data = readOrders();
    else if (collection === 'settings') data = readSettings();
    else if (collection === 'held') data = readHeld();
    else data = readJSON(COLLECTIONS[collection], null);
    try {
      callback(clone(data));
    } catch {
      // Consumer error is isolated.
    }

    return () => set.delete(callback);
  },
};

initialise();

export default adapter;
