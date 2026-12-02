const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
});

const inrDetailed = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});

export function formatCurrency(value, { detailed = false } = {}) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return detailed ? inrDetailed.format(0) : inr.format(0);
  return detailed ? inrDetailed.format(amount) : inr.format(Math.round(amount));
}

export function formatNumber(value) {
  const amount = Number(value);
  return new Intl.NumberFormat('en-IN').format(Number.isFinite(amount) ? amount : 0);
}

export function toDate(value) {
  if (value instanceof Date) return value;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

export function formatTimeIST(value) {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(toDate(value));
}

export function formatDateIST(value, options = {}) {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...options,
  }).format(toDate(value));
}

export function formatDateTimeIST(value) {
  return `${formatDateIST(value, { year: undefined })} · ${formatTimeIST(value)}`;
}

export function istDateKey(value = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(toDate(value));
  const get = (type) => parts.find((part) => part.type === type)?.value || '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

export function isTodayIST(value) {
  return istDateKey(value) === istDateKey(new Date());
}

export function isYesterdayIST(value) {
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
  return istDateKey(value) === istDateKey(yesterday);
}

export function isBeforeTodayIST(value) {
  return istDateKey(value) < istDateKey(new Date());
}

export function minutesSince(value) {
  const then = toDate(value).getTime();
  const diff = Date.now() - then;
  return Math.max(0, Math.floor(diff / 60000));
}

export function timeAgo(value) {
  const minutes = minutesSince(value);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr${hours === 1 ? '' : 's'} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? '' : 's'} ago`;
}

export function dayLabelFromKey(key, { includeDate = true } = {}) {
  const date = new Date(`${key}T12:00:00+05:30`);
  const label = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(date);
  if (!includeDate) return label.split(',')[0];
  return label;
}

export function lastSevenDaysIST() {
  const days = [];
  for (let index = 6; index >= 0; index -= 1) {
    const date = new Date(Date.now() - index * 24 * 60 * 60 * 1000);
    days.push({
      key: istDateKey(date),
      label: dayLabelFromKey(istDateKey(date)),
      isToday: index === 0,
    });
  }
  return days;
}

export function calculateTotals({ items = [], taxPercent = 0, tip = 0, discount = 0 } = {}) {
  const subtotal = items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0), 0);
  const tax = Math.round((subtotal * Math.max(0, Number(taxPercent) || 0)) / 100);
  const safeTip = Math.max(0, Number(tip) || 0);
  const safeDiscount = Math.min(subtotal + tax, Math.max(0, Number(discount) || 0));
  const total = Math.max(0, Math.round(subtotal + tax + safeTip - safeDiscount));
  const count = items.reduce((sum, item) => sum + Number(item.qty || 0), 0);
  return {
    subtotal: Math.round(subtotal),
    tax: Math.round(tax),
    tip: Math.round(safeTip),
    discount: Math.round(safeDiscount),
    total,
    count,
  };
}

export function pluralize(count, singular, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function initials(name = '') {
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

export function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

export function lineClamp(value = '', max = 90) {
  const text = String(value);
  if (text.length <= max) return text;
  return `${text.slice(0, Math.max(0, max - 1)).trimEnd()}…`;
}

export function startOfTodayISTTimestamp() {
  return new Date(`${istDateKey(new Date())}T00:00:00+05:30`).getTime();
}
