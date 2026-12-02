export const STORAGE_KEYS = {
  menu: 'pos_menu',
  orders: 'pos_orders',
  settings: 'pos_settings',
  counter: 'pos_counter',
  held: 'pos_held',
  cart: 'pos_cart',
  favourites: 'pos_favs',
  ui: 'pos_ui',
};

export const DEFAULT_SETTINGS = {
  shopName: 'KASHI',
  tagline: 'CHAAT, SWEETS & CHAI',
  heroHeadline: "DON'T YOU HUNGRYYY BABY!",
  address: '12, Chaat Gali, Chandni Chowk, Delhi 110006',
  phone: '9876543210',
  gstin: '',
  pin: '1234',
  staffPin: '1111',
  soundOn: true,
  repeatAlerts: true,
  receiptWidth: '80',
  upiId: '',
  taxPercent: 0,
};

export const ORDER_STATUSES = ['pending', 'preparing', 'ready', 'completed', 'cancelled'];
export const LIVE_STATUSES = ['pending', 'preparing', 'ready'];

export const STATUS_LABELS = {
  pending: 'New',
  preparing: 'Preparing',
  ready: 'Ready',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export const BOARD_COLUMNS = [
  { id: 'pending', label: 'NEW ORDERS', short: 'New' },
  { id: 'preparing', label: 'PREPARING', short: 'Preparing' },
  { id: 'ready', label: 'READY', short: 'Ready' },
  { id: 'completed', label: 'COMPLETED TODAY', short: 'Completed' },
];

export const ADMIN_TABS = [
  { id: 'orders', label: 'Live Orders', short: 'Orders' },
  { id: 'billing', label: 'Counter Billing', short: 'Billing' },
  { id: 'menu', label: 'Menu Manager', short: 'Menu' },
  { id: 'sales', label: 'Sales', short: 'Sales' },
  { id: 'qr', label: 'QR Code', short: 'QR' },
  { id: 'settings', label: 'Settings', short: 'Settings' },
];

export const CUSTOMER_PAYMENT_METHODS = [
  { id: 'Pay at Counter', label: 'Pay at Counter', note: 'Pay when you collect or after your meal.' },
  { id: 'UPI', label: 'UPI', note: 'Show the payment confirmation at the counter.' },
  { id: 'Cash on Pickup', label: 'Cash on Pickup', note: 'Keep exact change handy if possible.' },
];

export const COUNTER_PAYMENT_METHODS = ['Cash', 'UPI', 'Card'];
export const CUSTOMER_ORDER_TYPES = [
  { id: 'dine-in', label: 'Dine-in' },
  { id: 'takeaway', label: 'Takeaway' },
];

export const CATEGORY_ORDER = ['Snacks/Chaat', 'Sweets', 'Drinks', 'Specials'];
export const GST_PRESETS = [0, 5, 12, 18];
export const RECEIPT_WIDTHS = ['58', '80'];
export const DEFAULT_RECEIPT_WIDTH = '80';
export const PIN_SESSION_KEY = 'chompo_admin_unlocked';
export const STAFF_SESSION_KEY = 'kashi_staff_unlocked';
export const SPLASH_SESSION_KEY = 'chompo_splash_seen';
export const LAST_ORDER_KEY = 'chompo_last_order';
export const PRINT_EVENT = 'chompo:print';
export const MAX_ITEM_QTY = 99;
export const MAX_NAME_LENGTH = 60;
export const MAX_NOTE_LENGTH = 90;
export const OLD_ORDER_MINUTES = 10;
export const APP_NAME = 'KASHI';
export const APP_TAGLINE = 'ORDER & PAY';
export const DEFAULT_PIN = '1234';
export const DEFAULT_STAFF_PIN = '1111';
export const QR_BASE_NOTE =
  'When you open this app from a local file, the QR is generated but phones cannot reach it. Host it online and use the public URL.';

export const SIMULATED_NAMES = [
  'Aarav Sharma',
  'Isha Gupta',
  'Kabir Mehra',
  'Meera Nair',
  'Rohan Verma',
  'Ananya Singh',
  'Vihaan Patel',
  'Diya Kapoor',
  'Arjun Reddy',
  'Saanvi Joshi',
  'Aditya Rao',
  'Kiara Bansal',
];

export const SEO_LINKS = {
  instagram: 'https://instagram.com',
  maps: 'https://maps.google.com',
};
