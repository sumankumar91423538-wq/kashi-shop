import { MAX_NAME_LENGTH, MAX_NOTE_LENGTH } from '../config/constants';

export function normalizePhone(value = '') {
  const digits = String(value).replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

export function isValidIndianPhone(value = '') {
  return /^[6-9]\d{9}$/.test(normalizePhone(value));
}

export function isValidOptionalPhone(value = '') {
  return String(value || '').trim() === '' || isValidIndianPhone(value);
}

export function isValidName(value = '') {
  const clean = String(value).trim();
  return clean.length > 0 && clean.length <= MAX_NAME_LENGTH;
}

export function isValidNote(value = '') {
  return String(value || '').length <= MAX_NOTE_LENGTH;
}

export function isValidPin(value = '') {
  return /^\d{4}$/.test(String(value));
}

export function isValidPrice(value) {
  const price = Number(value);
  return Number.isFinite(price) && price > 0 && price <= 100000;
}

export function isValidTax(value) {
  const tax = Number(value);
  return Number.isFinite(tax) && tax >= 0 && tax <= 50;
}

export function isValidImageUrl(value = '') {
  const text = String(value || '').trim();
  if (!text) return true;
  if (text.startsWith('data:image/')) return true;
  try {
    const url = new URL(text);
    return ['http:', 'https:'].includes(url.protocol);
  } catch {
    return false;
  }
}

export function isValidHttpUrl(value = '') {
  try {
    const url = new URL(String(value).trim());
    return ['http:', 'https:'].includes(url.protocol);
  } catch {
    return false;
  }
}

export function trimTo(value, max) {
  return String(value || '').slice(0, max);
}

export function clampQuantity(value, max = 99) {
  const number = Math.round(Number(value) || 1);
  return Math.min(max, Math.max(1, number));
}
