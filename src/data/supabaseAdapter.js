import { createClient } from '@supabase/supabase-js';
import { DEFAULT_SETTINGS, MAX_ITEM_QTY } from '../config/constants';
import { createSeedMenu } from './seedMenu';

/**
 * Supabase adapter. It implements the exact same interface as the local
 * adapter so the app can switch between the two without touching the UI.
 * Run supabase/schema.sql once before the tables can be used.
 */
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);

export const supabase = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { persistSession: true, autoRefreshToken: true },
      realtime: { params: { eventsPerSecond: 10 } },
    })
  : null;

const TABLES = {
  menu: 'menu_items',
  orders: 'orders',
  settings: 'shop_settings',
  held: 'held_bills',
};

const clone = (value) =>
  typeof structuredClone === 'function' ? structuredClone(value) : JSON.parse(JSON.stringify(value));

function ensureClient() {
  if (!supabase) throw new Error('Supabase is not configured');
  return supabase;
}

function randomId() {
  try {
    return crypto.randomUUID();
  } catch {
    return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  }
}

function normaliseSettings(input = {}) {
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
    soundOn: Boolean(merged.soundOn),
    repeatAlerts: merged.repeatAlerts !== false,
    receiptWidth: String(merged.receiptWidth) === '58' ? '58' : '80',
    taxPercent: Number.isFinite(tax) ? Math.min(50, Math.max(0, tax)) : 0,
    pin: /^\d{4}$/.test(String(merged.pin)) ? String(merged.pin) : DEFAULT_SETTINGS.pin,
    staffPin: /^\d{4}$/.test(String(merged.staffPin))
      ? String(merged.staffPin)
      : DEFAULT_SETTINGS.staffPin,
  };
}

function menuFromRow(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    description: row.description || '',
    price: Number(row.price) || 0,
    image: row.image || '',
    available: row.available !== false,
    veg: row.veg !== false,
    rating: Number(row.rating) || 4.5,
    prepTime: row.prep_time || '10-15 min',
    createdAt: row.created_at || new Date().toISOString(),
  };
}

function menuToRow(item) {
  return {
    id: String(item.id || randomId()),
    name: String(item.name || 'Untitled dish').slice(0, 70),
    category: String(item.category || 'Specials').slice(0, 40),
    description: String(item.description || '').slice(0, 160),
    price: Math.max(1, Number(item.price) || 1),
    image: String(item.image || '').slice(0, 800),
    available: item.available !== false,
    veg: item.veg !== false,
    rating: Math.min(5, Math.max(1, Number(item.rating) || 4.5)),
    prep_time: String(item.prepTime || '10-15 min').slice(0, 20),
    created_at: item.createdAt || new Date().toISOString(),
  };
}

function tableNumberFromRow(row = {}) {
  const direct = String(row.table_number || '').replace(/\D/g, '').slice(0, 3);
  if (direct) return direct;
  const match = String(row.table_note || '').match(/table\s*(\d{1,3})/i);
  return match ? match[1] : '';
}

function orderFromRow(row) {
  const items = Array.isArray(row.items) ? row.items : [];
  return {
    id: row.id,
    token: row.token,
    customerName: row.customer_name || 'Walk-in guest',
    phone: row.phone || '',
    orderType: row.order_type || 'takeaway',
    tableNote: row.table_note || '',
    tableNumber: tableNumberFromRow(row),
    items: items.map((item) => ({
      id: String(item.id || ''),
      name: String(item.name || 'Dish'),
      price: Number(item.price) || 0,
      qty: Math.max(1, Math.min(MAX_ITEM_QTY, Number(item.qty) || 1)),
    })),
    subtotal: Number(row.subtotal) || 0,
    tax: Number(row.tax) || 0,
    discount: Number(row.discount) || 0,
    tip: Number(row.tip) || 0,
    total: Number(row.total) || 0,
    status: row.status || 'pending',
    source: row.source || 'customer',
    paymentMode: row.payment_mode || 'Pay at Counter',
    paymentStatus: row.payment_status === 'paid' ? 'paid' : 'pending',
    createdAt: row.created_at || new Date().toISOString(),
    updatedAt: row.updated_at || row.created_at || new Date().toISOString(),
  };
}

function orderToRow(order) {
  return {
    id: order.id || randomId(),
    token: order.token,
    customer_name: String(order.customerName || 'Walk-in guest').slice(0, 60),
    phone: String(order.phone || '').slice(0, 20),
    order_type: ['dine-in', 'takeaway', 'walk-in'].includes(order.orderType)
      ? order.orderType
      : 'takeaway',
    table_note: String(order.tableNote || '').slice(0, 120),
    table_number: tableNumberFromRow(order),
    items: Array.isArray(order.items) ? order.items : [],
    subtotal: Math.max(0, Number(order.subtotal) || 0),
    tax: Math.max(0, Number(order.tax) || 0),
    discount: Math.max(0, Number(order.discount) || 0),
    tip: Math.max(0, Number(order.tip) || 0),
    total: Math.max(0, Number(order.total) || 0),
    status: order.status || 'pending',
    source: order.source === 'counter' ? 'counter' : 'customer',
    payment_mode: String(order.paymentMode || 'Pay at Counter').slice(0, 40),
    payment_status: order.paymentStatus === 'paid' ? 'paid' : 'pending',
    created_at: order.createdAt || new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

function throwIf(error, fallback) {
  if (error) throw new Error(error.message || fallback);
}

let seedingPromise = null;
async function ensureSeedData() {
  const client = ensureClient();
  if (seedingPromise) return seedingPromise;
  seedingPromise = (async () => {
    const menuCheck = await client.from(TABLES.menu).select('id').limit(1);
    throwIf(menuCheck.error, 'Could not read the menu table');
    if (!menuCheck.data?.length) {
      const rows = createSeedMenu().map(menuToRow);
      const seeded = await client.from(TABLES.menu).upsert(rows);
      throwIf(seeded.error, 'Could not seed the menu');
    }

    const settingsCheck = await client.from(TABLES.settings).select('id').eq('id', 1).maybeSingle();
    throwIf(settingsCheck.error, 'Could not read shop settings');
    if (!settingsCheck.data) {
      const seeded = await client
        .from(TABLES.settings)
        .upsert({ id: 1, data: normaliseSettings(DEFAULT_SETTINGS), updated_at: new Date().toISOString() });
      throwIf(seeded.error, 'Could not seed shop settings');
    }
  })().catch((error) => {
    seedingPromise = null;
    throw error;
  });
  return seedingPromise;
}

async function getMenuRemote() {
  await ensureSeedData();
  const client = ensureClient();
  const { data, error } = await client
    .from(TABLES.menu)
    .select('*')
    .order('created_at', { ascending: true });
  throwIf(error, 'Could not load the menu');
  return (data || []).map(menuFromRow);
}

async function getOrdersRemote() {
  await ensureSeedData();
  const client = ensureClient();
  const { data, error } = await client
    .from(TABLES.orders)
    .select('*')
    .order('created_at', { ascending: false });
  throwIf(error, 'Could not load orders');
  return (data || []).map(orderFromRow);
}

async function getSettingsRemote() {
  await ensureSeedData();
  const client = ensureClient();
  const { data, error } = await client.from(TABLES.settings).select('data').eq('id', 1).maybeSingle();
  throwIf(error, 'Could not load settings');
  return normaliseSettings(data?.data || DEFAULT_SETTINGS);
}

async function getHeldRemote() {
  const client = ensureClient();
  const { data, error } = await client
    .from(TABLES.held)
    .select('*')
    .order('created_at', { ascending: true });
  throwIf(error, 'Could not load held bills');
  return (data || []).map((row) => row.data).filter(Boolean);
}

function fillHeldBill(bill) {
  return {
    id: bill.id || randomId(),
    customerName: String(bill.customerName || '').slice(0, 60),
    customerPhone: String(bill.customerPhone || '').slice(0, 20),
    items: Array.isArray(bill.items)
      ? bill.items.map((item) => ({
          id: String(item.id || ''),
          name: String(item.name || 'Dish'),
          price: Math.max(0, Number(item.price) || 0),
          qty: Math.max(1, Math.min(MAX_ITEM_QTY, Number(item.qty) || 1)),
        }))
      : [],
    discountType: bill.discountType === 'percent' ? 'percent' : 'flat',
    discountValue: Math.max(0, Number(bill.discountValue) || 0),
    paymentMode: String(bill.paymentMode || 'Cash'),
    createdAt: bill.createdAt || new Date().toISOString(),
  };
}

const adapter = {
  async getMenu() {
    return getMenuRemote();
  },

  async saveMenu(menu) {
    await ensureSeedData();
    const client = ensureClient();
    const clean = (Array.isArray(menu) ? menu : []).map((item) => menuToRow(item));
    if (!clean.length) return [];
    const upserted = await client.from(TABLES.menu).upsert(clean);
    throwIf(upserted.error, 'Could not save the menu');
    const ids = clean.map((item) => item.id);
    const { data: existing } = await client.from(TABLES.menu).select('id');
    const staleIds = (existing || []).map((item) => item.id).filter((id) => !ids.includes(id));
    if (staleIds.length) {
      const removed = await client.from(TABLES.menu).delete().in('id', staleIds);
      throwIf(removed.error, 'Could not remove stale menu items');
    }
    return clean.map(menuFromRow);
  },

  async upsertItem(item) {
    await ensureSeedData();
    const client = ensureClient();
    const row = menuToRow(item);
    const { data, error } = await client.from(TABLES.menu).upsert(row).select().single();
    throwIf(error, 'Could not save this item');
    return menuFromRow(data);
  },

  async deleteItem(id) {
    const client = ensureClient();
    const { error } = await client.from(TABLES.menu).delete().eq('id', id);
    throwIf(error, 'Could not delete this item');
    return true;
  },

  async getOrders() {
    return getOrdersRemote();
  },

  async addOrder(order) {
    await ensureSeedData();
    const client = ensureClient();
    let token = order.token;
    if (!token) {
      const { data, error } = await client.rpc('next_order_token');
      throwIf(error, 'Could not allocate a token');
      token = data;
    }
    const baseRow = orderToRow({ ...order, token });
    const insertRow = async (rowToInsert) =>
      client.from(TABLES.orders).insert(rowToInsert).select().single();
    let { data, error } = await insertRow(baseRow);
    if (error && /table_number/.test(String(error.message || '')) && /column/i.test(String(error.message || ''))) {
      const { table_number: _ignored, ...legacyRow } = baseRow;
      ({ data, error } = await insertRow(legacyRow));
    }
    if (error) {
      // A token collision is extraordinarily unlikely because the RPC is atomic,
      // but one clean retry keeps the counter reliable if two older counters clash.
      if (String(error.message || '').toLowerCase().includes('duplicate')) {
        const retry = await client.rpc('next_order_token');
        throwIf(retry.error, 'Could not allocate a new token');
        const retryRow = orderToRow({ ...order, token: retry.data });
        let { data: retryData, error: retryError } = await insertRow(retryRow);
        if (
          retryError &&
          /table_number/.test(String(retryError.message || '')) &&
          /column/i.test(String(retryError.message || ''))
        ) {
          const { table_number: _ignored, ...legacyRetry } = retryRow;
          ({ data: retryData, error: retryError } = await insertRow(legacyRetry));
        }
        throwIf(retryError, 'Could not save your order');
        return orderFromRow(retryData);
      }
      throw new Error(error.message || 'Could not save your order');
    }
    return orderFromRow(data);
  },

  async updateOrder(id, patch) {
    const client = ensureClient();
    const mapped = {};
    const keys = {
      customerName: 'customer_name',
      phone: 'phone',
      orderType: 'order_type',
      tableNote: 'table_note',
      tableNumber: 'table_number',
      items: 'items',
      subtotal: 'subtotal',
      tax: 'tax',
      discount: 'discount',
      tip: 'tip',
      total: 'total',
      status: 'status',
      source: 'source',
      paymentMode: 'payment_mode',
      paymentStatus: 'payment_status',
      createdAt: 'created_at',
      token: 'token',
    };
    Object.entries(patch || {}).forEach(([key, value]) => {
      if (keys[key]) mapped[keys[key]] = value;
    });
    mapped.updated_at = new Date().toISOString();
    const { data, error } = await client
      .from(TABLES.orders)
      .update(mapped)
      .eq('id', id)
      .select()
      .single();
    throwIf(error, 'Could not update this order');
    return orderFromRow(data);
  },

  async replaceOrders(orders) {
    await ensureSeedData();
    const client = ensureClient();
    const ids = (orders || []).map((order) => order.id);
    if (ids.length) {
      const { error } = await client.from(TABLES.orders).delete().not('id', 'in', `(${ids.join(',')})`);
      throwIf(error, 'Could not replace orders');
    } else {
      const { error } = await client.from(TABLES.orders).delete().neq('id', '00000000-0000-0000-0000-000000000000');
      throwIf(error, 'Could not clear orders');
    }
    return getOrdersRemote();
  },

  async getSettings() {
    return getSettingsRemote();
  },

  async saveSettings(patch) {
    const client = ensureClient();
    const current = await getSettingsRemote();
    const next = normaliseSettings({ ...current, ...(patch || {}) });
    const { data, error } = await client
      .from(TABLES.settings)
      .upsert({ id: 1, data: next, updated_at: new Date().toISOString() })
      .select()
      .single();
    throwIf(error, 'Could not save settings');
    return normaliseSettings(data.data);
  },

  async nextToken() {
    const client = ensureClient();
    const { data, error } = await client.rpc('next_order_token');
    throwIf(error, 'Could not allocate a token');
    return data;
  },

  async getHeldBills() {
    return getHeldRemote();
  },

  async saveHeldBills(bills) {
    const client = ensureClient();
    const clean = (bills || []).map(fillHeldBill);
    if (clean.length) {
      const rows = clean.map((bill) => ({
        id: bill.id,
        data: bill,
        created_at: bill.createdAt,
      }));
      const { error } = await client.from(TABLES.held).upsert(rows);
      throwIf(error, 'Could not save held bills');
      const { data: existing } = await client.from(TABLES.held).select('id');
      const stale = (existing || []).map((row) => row.id).filter((id) => !clean.some((bill) => bill.id === id));
      if (stale.length) {
        const removed = await client.from(TABLES.held).delete().in('id', stale);
        throwIf(removed.error, 'Could not tidy held bills');
      }
    } else {
      const { error } = await client.from(TABLES.held).delete().neq('id', '__never__');
      throwIf(error, 'Could not clear held bills');
    }
    return clean;
  },

  async clearTodayOrders() {
    const client = ensureClient();
    const orders = await getOrdersRemote();
    const today = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
    const todayIds = orders
      .filter(
        (order) =>
          new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Asia/Kolkata',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
          }).format(new Date(order.createdAt)) === today,
      )
      .map((order) => order.id);
    if (todayIds.length) {
      const { error } = await client.from(TABLES.orders).delete().in('id', todayIds);
      throwIf(error, 'Could not clear today’s orders');
    }
    return true;
  },

  async resetAllData() {
    const client = ensureClient();
    const rpc = await client.rpc('chompo_clear_orders');
    throwIf(rpc.error, 'Could not reset orders');
    await this.saveMenu(createSeedMenu());
    await this.saveSettings(DEFAULT_SETTINGS);
    const clearHeld = await client.from(TABLES.held).delete().neq('id', '__never__');
    throwIf(clearHeld.error, 'Could not reset held bills');
    return true;
  },

  subscribe(collection, callback) {
    if (!supabase || !TABLES[collection]) return () => {};
    let active = true;
    let channel = null;
    const table = TABLES[collection];

    const readCollection = async () => {
      if (collection === 'menu') return getMenuRemote();
      if (collection === 'orders') return getOrdersRemote();
      if (collection === 'settings') return getSettingsRemote();
      if (collection === 'held') return getHeldRemote();
      return [];
    };

    const emit = async () => {
      try {
        const data = await readCollection();
        if (active) callback(data);
      } catch {
        if (active) callback(collection === 'orders' || collection === 'menu' ? [] : {});
      }
    };

    emit();
    channel = supabase
      .channel(`chompo-${collection}-${Math.random().toString(36).slice(2, 9)}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table },
        () => {
          void emit();
        },
      )
      .subscribe();

    return () => {
      active = false;
      if (channel) {
        try {
          supabase.removeChannel(channel);
        } catch {
          // Realtime channel cleanup is best-effort.
        }
      }
    };
  },
};

export default adapter;
