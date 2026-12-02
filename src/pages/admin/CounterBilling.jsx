import { useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Archive,
  Loader2,
  MapPin,
  PauseCircle,
  Percent,
  Phone,
  Plus,
  Printer,
  ReceiptText,
  RotateCcw,
  Search,
  ShoppingBasket,
  Trash2,
  UserRound,
  X,
} from 'lucide-react';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import Modal from '../../components/ui/Modal';
import PillButton from '../../components/ui/PillButton';
import QtyStepper from '../../components/ui/QtyStepper';
import FoodImage from '../../components/ui/FoodImage';
import { useAdminData } from '../../context/AdminDataContext';
import useHeldBills from '../../hooks/useHeldBills';
import DB from '../../data/db';
import { printBill } from '../../utils/printBill';
import { calculateTotals, formatCurrency, formatDateTimeIST } from '../../utils/format';
import { isValidOptionalPhone, normalizePhone } from '../../utils/validators';
import { COUNTER_PAYMENT_METHODS, MAX_ITEM_QTY } from '../../config/constants';
import { STRINGS } from '../../config/strings';

function createId() {
  try {
    return crypto.randomUUID();
  } catch {
    return `held-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }
}

function discountFrom(type, value, subtotal) {
  const numeric = Math.max(0, Number(value) || 0);
  if (!numeric) return 0;
  if (type === 'percent') return Math.min(subtotal, Math.round((subtotal * Math.min(100, numeric)) / 100));
  return Math.min(subtotal, Math.round(numeric));
}

function billTotals(items, taxPercent, discountType, discountValue) {
  const subtotal = items.reduce((sum, line) => sum + Number(line.price || 0) * Number(line.qty || 0), 0);
  const discount = discountFrom(discountType, discountValue, subtotal);
  return calculateTotals({ items, taxPercent, discount });
}

export default function CounterBilling() {
  const { menu = [], menuLoading, settings } = useAdminData();
  const { held, saveHeldBills } = useHeldBills();

  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [tableNumber, setTableNumber] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [discountType, setDiscountType] = useState('flat');
  const [discountValue, setDiscountValue] = useState('');
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [busy, setBusy] = useState('');
  const [showHeld, setShowHeld] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key !== '/') return;
      const tag = document.activeElement?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      event.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const categories = useMemo(() => {
    const present = [...new Set(menu.map((item) => item.category))].sort();
    return ['All', ...present];
  }, [menu]);

  const filteredMenu = useMemo(() => {
    const search = query.trim().toLowerCase();
    return menu
      .filter((item) => (category === 'All' ? true : item.category === category))
      .filter((item) =>
        search ? `${item.name} ${item.description} ${item.category}`.toLowerCase().includes(search) : true,
      );
  }, [category, menu, query]);

  const billLines = useMemo(
    () =>
      cart.map((line) => {
        const live = menu.find((item) => item.id === line.id);
        return {
          ...line,
          name: live?.name || line.name,
          price: Number(live?.price ?? line.price),
          available: Boolean(live?.available),
          missing: !live,
        };
      }),
    [cart, menu],
  );

  const unavailable = billLines.filter((line) => !line.available || line.missing);
  const totals = billTotals(
    billLines.map((line) => ({ ...line, price: line.price, qty: line.qty })),
    settings.taxPercent,
    discountType,
    discountValue,
  );
  const count = billLines.reduce((sum, line) => sum + line.qty, 0);

  const resetBill = () => {
    setCart([]);
    setCustomerName('');
    setPhone('');
    setTableNumber('');
    setPhoneError('');
    setDiscountType('flat');
    setDiscountValue('');
    setPaymentMode('Cash');
  };

  const addItem = (item) => {
    if (!item?.available) {
      toast.error(STRINGS.billing.outOfStock);
      return;
    }
    setCart((current) => {
      const existing = current.find((line) => line.id === item.id);
      if (existing) {
        return current.map((line) =>
          line.id === item.id
            ? { ...line, qty: Math.min(MAX_ITEM_QTY, line.qty + 1) }
            : line,
        );
      }
      return [
        ...current,
        { id: item.id, name: item.name, price: Number(item.price) || 0, qty: 1 },
      ];
    });
  };

  const setQty = (id, qty) => {
    const next = Math.round(Number(qty) || 0);
    if (next <= 0) {
      setCart((current) => current.filter((line) => line.id !== id));
      return;
    }
    setCart((current) =>
      current.map((line) =>
        line.id === id ? { ...line, qty: Math.min(MAX_ITEM_QTY, next) } : line,
      ),
    );
  };

  const validate = ({ requirePhone = false } = {}) => {
    if (!billLines.length) {
      toast.error(STRINGS.billing.emptyText);
      return false;
    }
    if (unavailable.length) {
      toast.error(`${STRINGS.billing.outOfStock}: ${unavailable.map((line) => line.name).join(', ')}`);
      return false;
    }
    if (requirePhone && !isValidOptionalPhone(phone)) {
      setPhoneError(STRINGS.billing.invalidPhone);
      return false;
    }
    return true;
  };

  const buildOrder = () => ({
    customerName: customerName.trim() || 'Walk-in guest',
    phone: normalizePhone(phone),
    orderType: tableNumber ? 'dine-in' : 'walk-in',
    tableNote: tableNumber ? `Table ${tableNumber}` : '',
    tableNumber,
    items: billLines.map((line) => ({
      id: line.id,
      name: line.name,
      price: line.price,
      qty: line.qty,
    })),
    subtotal: totals.subtotal,
    tax: totals.tax,
    discount: totals.discount,
    tip: 0,
    total: totals.total,
    status: 'completed',
    source: 'counter',
    paymentMode,
    paymentStatus: 'paid',
  });

  const charge = async ({ print = false } = {}) => {
    if (busy) return;
    if (!validate({ requirePhone: true })) return;
    setPhoneError('');
    setBusy(print ? 'print' : 'save');
    try {
      const order = await DB.addOrder(buildOrder());
      if (print) printBill(order, settings);
      toast.success(STRINGS.billing.billCreated);
      resetBill();
    } catch (error) {
      toast.error(error?.message || STRINGS.errors.orderSave);
    } finally {
      setBusy('');
    }
  };

  const holdBill = async () => {
    if (busy) return;
    if (!validate()) return;
    setBusy('hold');
    try {
      const bill = {
        id: createId(),
        customerName: customerName.trim(),
        customerPhone: normalizePhone(phone),
        tableNumber,
        items: billLines.map((line) => ({
          id: line.id,
          name: line.name,
          price: line.price,
          qty: line.qty,
        })),
        discountType,
        discountValue: Number(discountValue) || 0,
        paymentMode,
        createdAt: new Date().toISOString(),
      };
      await saveHeldBills([...held, bill]);
      toast.success(STRINGS.billing.billHeld);
      resetBill();
    } catch (error) {
      toast.error(error?.message || STRINGS.errors.generic);
    } finally {
      setBusy('');
    }
  };

  const resumeHeld = async (bill) => {
    if (busy) return;
    setBusy(`resume-${bill.id}`);
    try {
      setCart(
        (bill.items || []).map((item) => ({
          id: item.id,
          name: item.name,
          price: Number(item.price) || 0,
          qty: Math.max(1, Math.min(MAX_ITEM_QTY, Number(item.qty) || 1)),
        })),
      );
      setCustomerName(bill.customerName || '');
      setPhone(bill.customerPhone || '');
      setTableNumber(bill.tableNumber || '');
      setDiscountType(bill.discountType === 'percent' ? 'percent' : 'flat');
      setDiscountValue(bill.discountValue ? String(bill.discountValue) : '');
      setPaymentMode(COUNTER_PAYMENT_METHODS.includes(bill.paymentMode) ? bill.paymentMode : 'Cash');
      await saveHeldBills(held.filter((entry) => entry.id !== bill.id));
      setShowHeld(false);
      toast.success(STRINGS.billing.resume);
    } catch (error) {
      toast.error(error?.message || STRINGS.errors.generic);
    } finally {
      setBusy('');
    }
  };

  const deleteHeld = async (bill) => {
    setBusy(`delete-${bill.id}`);
    try {
      await saveHeldBills(held.filter((entry) => entry.id !== bill.id));
    } catch (error) {
      toast.error(error?.message || STRINGS.errors.generic);
    } finally {
      setBusy('');
    }
  };

  return (
    <div className="space-y-5">
      <AdminPageHeader
        kicker={STRINGS.admin.billingKicker}
        title={STRINGS.admin.billing}
        subtitle={STRINGS.billing.subtitle}
        actions={
          <button
            type="button"
            onClick={() => setShowHeld(true)}
            className="font-display inline-flex min-h-11 items-center gap-2 rounded-full border border-black/15 bg-white px-4 text-[10px] uppercase tracking-[0.08em] transition-colors hover:border-brand-black"
          >
            <Archive size={14} aria-hidden="true" /> {STRINGS.billing.held}
            <span className="grid h-5 min-w-5 place-items-center rounded-full bg-brand-black px-1.5 text-[9px] text-brand-cream">
              {held.length}
            </span>
          </button>
        }
      />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_390px]">
        <section aria-label="Menu for counter billing" className="min-w-0 space-y-3">
          <div className="admin-card p-3">
            <div className="relative">
              <Search
                size={17}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted"
                aria-hidden="true"
              />
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={STRINGS.billing.searchPlaceholder}
                className="input-clean bg-brand-cream/35 pl-10"
                aria-label={STRINGS.billing.searchPlaceholder}
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded border border-black/10 bg-white px-1.5 py-0.5 text-[8px] font-bold text-brand-muted">
                /
              </span>
            </div>
            <div className="no-scrollbar mt-2.5 flex gap-1.5 overflow-x-auto pb-0.5">
              {categories.map((entry) => (
                <button
                  key={entry}
                  type="button"
                  onClick={() => setCategory(entry)}
                  className={`min-h-8 shrink-0 rounded-full border px-3 text-[9px] font-bold uppercase tracking-[0.06em] transition-colors ${
                    category === entry
                      ? 'border-brand-black bg-brand-black text-brand-cream'
                      : 'border-black/10 bg-white text-brand-black hover:border-black/30'
                  }`}
                >
                  {entry === 'All' ? STRINGS.menuManager.allCategories : entry}
                </button>
              ))}
            </div>
          </div>

          {menuLoading ? (
            <div className="grid min-h-[280px] place-items-center rounded-[24px] border border-dashed border-black/15 bg-white/50">
              <span className="h-7 w-7 animate-spin rounded-full border-2 border-brand-red/20 border-t-brand-red" />
            </div>
          ) : !filteredMenu.length ? (
            <div className="grid min-h-[220px] place-items-center rounded-[24px] border border-dashed border-black/15 bg-white/50 p-6 text-center">
              <div>
                <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-brand-cream text-brand-red">
                  <ShoppingBasket size={19} aria-hidden="true" />
                </span>
                <p className="font-display mt-3 text-[16px] uppercase">{STRINGS.explore.noResultsTitle}</p>
                <p className="mt-1 text-[10px] text-brand-muted">{STRINGS.explore.noResultsText}</p>
              </div>
            </div>
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2 2xl:grid-cols-3">
              {filteredMenu.map((item) => {
                const inCart = cart.find((line) => line.id === item.id)?.qty || 0;
                return (
                  <article
                    key={item.id}
                    className={`admin-card flex items-center gap-2.5 p-2.5 ${
                      item.available ? '' : 'opacity-65'
                    }`}
                  >
                    <FoodImage
                      src={item.image}
                      alt={item.name}
                      category={item.category}
                      className={`h-[58px] w-[58px] shrink-0 rounded-[14px] ${
                        item.available ? '' : 'grayscale'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-display line-clamp-1 text-[13px] uppercase leading-none">
                        {item.name}
                      </p>
                      <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.08em] text-brand-muted">
                        {item.category}
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        <p className="font-display text-[15px] leading-none text-brand-red">
                          {formatCurrency(item.price)}
                        </p>
                        {!item.available ? (
                          <span className="rounded-full bg-red-50 px-1.5 py-0.5 text-[7px] font-bold uppercase tracking-[0.06em] text-red-700">
                            {STRINGS.billing.outOfStock}
                          </span>
                        ) : inCart ? (
                          <span className="rounded-full bg-brand-cream px-1.5 py-0.5 text-[7px] font-bold uppercase tracking-[0.06em] text-brand-muted">
                            {inCart} in bill
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => addItem(item)}
                      disabled={!item.available}
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-black text-brand-cream transition-colors hover:bg-brand-red disabled:bg-black/15 disabled:text-black/30"
                      aria-label={`${STRINGS.common.add} ${item.name}`}
                    >
                      <Plus size={17} strokeWidth={2.7} aria-hidden="true" />
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <aside className="xl:sticky xl:top-4" aria-label="Current bill">
          <div className="admin-card overflow-hidden">
            <div className="flex items-center justify-between gap-3 bg-brand-black px-4 py-3 text-brand-cream">
              <div>
                <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-brand-cream/50">
                  {STRINGS.billing.bill}
                </p>
                <p className="font-display mt-0.5 text-[22px] leading-none">
                  {count ? `${count} ${count === 1 ? STRINGS.common.item : STRINGS.common.items}` : 'Empty'}
                </p>
              </div>
              {cart.length ? (
                <button
                  type="button"
                  onClick={resetBill}
                  className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-white/20 px-2.5 text-[8px] font-bold uppercase tracking-[0.07em] text-brand-cream/70 transition-colors hover:bg-white/10 hover:text-brand-cream"
                >
                  <RotateCcw size={11} aria-hidden="true" /> {STRINGS.billing.clear}
                </button>
              ) : null}
            </div>

            <div className="p-3.5">
              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="field-label">{STRINGS.billing.customerName}</span>
                  <div className="relative">
                    <UserRound
                      size={13}
                      className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-brand-muted"
                      aria-hidden="true"
                    />
                    <input
                      value={customerName}
                      onChange={(event) => setCustomerName(event.target.value)}
                      placeholder={STRINGS.billing.customerNamePlaceholder}
                      maxLength={60}
                      className="h-10 w-full rounded-xl border border-black/10 bg-brand-cream/30 pl-8 pr-2.5 text-[11px] font-medium focus:border-brand-red focus:outline-none"
                    />
                  </div>
                </label>
                <label className="block">
                  <span className="field-label">{STRINGS.billing.customerPhone}</span>
                  <div className="relative">
                    <Phone
                      size={13}
                      className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-brand-muted"
                      aria-hidden="true"
                    />
                    <input
                      value={phone}
                      inputMode="numeric"
                      onChange={(event) => {
                        setPhone(event.target.value.replace(/\D/g, '').slice(0, 10));
                        setPhoneError('');
                      }}
                      placeholder="Optional"
                      className={`h-10 w-full rounded-xl border bg-brand-cream/30 pl-8 pr-2.5 text-[11px] font-medium focus:outline-none ${
                        phoneError ? 'border-brand-red' : 'border-black/10 focus:border-brand-red'
                      }`}
                    />
                  </div>
                </label>
                <label className="col-span-2 block">
                  <span className="field-label">{STRINGS.billing.tableNumber}</span>
                  <div className="relative">
                    <MapPin
                      size={13}
                      className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-brand-muted"
                      aria-hidden="true"
                    />
                    <input
                      value={tableNumber}
                      inputMode="numeric"
                      onChange={(event) =>
                        setTableNumber(event.target.value.replace(/\D/g, '').slice(0, 3))
                      }
                      placeholder={STRINGS.billing.tableNumberPlaceholder}
                      className="h-10 w-full rounded-xl border border-black/10 bg-brand-cream/30 pl-8 pr-2.5 text-[11px] font-medium focus:border-brand-red focus:outline-none"
                    />
                  </div>
                </label>
              </div>
              {phoneError ? <p className="mt-1 text-[9px] font-medium text-brand-red">{phoneError}</p> : null}

              <div className="mt-3 min-h-[130px]">
                {!billLines.length ? (
                  <div className="grid min-h-[130px] place-items-center rounded-2xl border border-dashed border-black/15 bg-brand-cream/30 px-4 text-center">
                    <div>
                      <ReceiptText size={22} className="mx-auto text-brand-muted/50" aria-hidden="true" />
                      <p className="font-display mt-2 text-[12px] uppercase text-brand-muted">
                        {STRINGS.billing.emptyTitle}
                      </p>
                      <p className="mt-1 text-[9px] leading-relaxed text-brand-muted/80">
                        {STRINGS.billing.emptyText}
                      </p>
                    </div>
                  </div>
                ) : (
                  billLines.map((line) => (
                    <div
                      key={line.id}
                      className={`flex items-center gap-2 border-b border-black/[0.07] py-2.5 last:border-b-0 ${
                        line.available ? '' : 'opacity-70'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-1 text-[11px] font-bold text-brand-black">{line.name}</p>
                        <p className="mt-0.5 text-[8px] font-medium text-brand-muted">
                          {formatCurrency(line.price)} each
                          {!line.available ? ' · unavailable' : ''}
                        </p>
                      </div>
                      <QtyStepper
                        qty={line.qty}
                        onChange={(qty) => setQty(line.id, qty)}
                        max={MAX_ITEM_QTY}
                        compact
                        className="scale-90 origin-right"
                        label={`Quantity for ${line.name}`}
                      />
                      <button
                        type="button"
                        onClick={() => setQty(line.id, 0)}
                        className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-brand-muted transition-colors hover:bg-red-50 hover:text-brand-red"
                        aria-label={`${STRINGS.cart.remove}: ${line.name}`}
                      >
                        <Trash2 size={13} aria-hidden="true" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {unavailable.length ? (
                <p className="mt-1 rounded-xl bg-amber-50 px-3 py-2 text-[9px] font-medium leading-snug text-amber-900">
                  {STRINGS.billing.outOfStock}: {unavailable.map((line) => line.name).join(', ')}. Remove or
                  refresh these lines before charging.
                </p>
              ) : null}

              <div className="mt-3 rounded-2xl bg-brand-cream/55 p-2.5">
                <p className="field-label">{STRINGS.billing.discount}</p>
                <div className="flex items-center gap-1.5">
                  <div className="flex rounded-full border border-black/10 bg-white p-0.5">
                    <button
                      type="button"
                      onClick={() => setDiscountType('flat')}
                      className={`min-h-7 rounded-full px-2.5 text-[9px] font-bold uppercase transition-colors ${
                        discountType === 'flat' ? 'bg-brand-black text-brand-cream' : 'text-brand-muted'
                      }`}
                      aria-pressed={discountType === 'flat'}
                    >
                      ₹
                    </button>
                    <button
                      type="button"
                      onClick={() => setDiscountType('percent')}
                      className={`grid min-h-7 w-8 place-items-center rounded-full transition-colors ${
                        discountType === 'percent' ? 'bg-brand-black text-brand-cream' : 'text-brand-muted'
                      }`}
                      aria-pressed={discountType === 'percent'}
                    >
                      <Percent size={11} aria-hidden="true" />
                    </button>
                  </div>
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    max={discountType === 'percent' ? 100 : undefined}
                    value={discountValue}
                    onChange={(event) => setDiscountValue(event.target.value)}
                    placeholder={discountType === 'percent' ? '0%' : '₹0'}
                    className="h-9 min-w-0 flex-1 rounded-xl border border-black/10 bg-white px-3 text-[11px] font-semibold focus:border-brand-red focus:outline-none"
                    aria-label={STRINGS.billing.discount}
                  />
                  {Number(discountValue) > 0 ? (
                    <button
                      type="button"
                      onClick={() => setDiscountValue('')}
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-brand-muted hover:text-brand-red"
                      aria-label="Clear discount"
                    >
                      <X size={13} aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
              </div>

              <dl className="mt-3 space-y-1.5 text-[10px]">
                <div className="flex items-center justify-between">
                  <dt className="text-brand-muted">{STRINGS.billing.subtotal}</dt>
                  <dd className="font-semibold">{formatCurrency(totals.subtotal)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-brand-muted">{STRINGS.billing.tax}</dt>
                  <dd className="font-semibold">{formatCurrency(totals.tax)}</dd>
                </div>
                {totals.discount > 0 ? (
                  <div className="flex items-center justify-between">
                    <dt className="text-brand-muted">{STRINGS.billing.discountLine}</dt>
                    <dd className="font-semibold text-emerald-700">−{formatCurrency(totals.discount)}</dd>
                  </div>
                ) : null}
                <div className="flex items-end justify-between border-t border-black/10 pt-2">
                  <dt className="font-display text-[14px] uppercase">{STRINGS.billing.total}</dt>
                  <dd className="font-display text-[26px] leading-none text-brand-red">
                    {formatCurrency(totals.total)}
                  </dd>
                </div>
              </dl>

              <div className="mt-3">
                <p className="field-label">{STRINGS.billing.paymentMode}</p>
                <div className="grid grid-cols-3 gap-1.5" role="group" aria-label={STRINGS.billing.paymentMode}>
                  {COUNTER_PAYMENT_METHODS.map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setPaymentMode(mode)}
                      aria-pressed={paymentMode === mode}
                      className={`min-h-9 rounded-full border text-[9px] font-bold uppercase tracking-[0.06em] transition-colors ${
                        paymentMode === mode
                          ? 'border-brand-black bg-brand-black text-brand-cream'
                          : 'border-black/10 bg-white text-brand-black hover:border-black/30'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-3 space-y-2">
                <PillButton
                  variant="red"
                  size="sm"
                  loading={busy === 'print'}
                  disabled={!billLines.length || Boolean(busy)}
                  icon={Printer}
                  onClick={() => charge({ print: true })}
                >
                  {STRINGS.billing.savePrint}
                </PillButton>
                <div className="grid grid-cols-2 gap-2">
                  <PillButton
                    variant="black"
                    size="sm"
                    loading={busy === 'save'}
                    disabled={!billLines.length || Boolean(busy)}
                    onClick={() => charge({ print: false })}
                  >
                    {STRINGS.billing.generateBill}
                  </PillButton>
                  <PillButton
                    variant="outline"
                    size="sm"
                    loading={busy === 'hold'}
                    disabled={!billLines.length || Boolean(busy)}
                    icon={PauseCircle}
                    onClick={holdBill}
                  >
                    {STRINGS.billing.holdBill}
                  </PillButton>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      <Modal
        open={showHeld}
        onClose={() => setShowHeld(false)}
        title={STRINGS.billing.held}
        subtitle={held.length ? `${held.length} parked ${held.length === 1 ? 'bill' : 'bills'}` : STRINGS.billing.heldEmpty}
        size="md"
      >
        {!held.length ? (
          <div className="grid min-h-[160px] place-items-center rounded-2xl border border-dashed border-black/15 bg-white/50 text-center">
            <div>
              <Archive size={25} className="mx-auto text-brand-muted/50" aria-hidden="true" />
              <p className="font-display mt-2 text-[15px] uppercase text-brand-muted">
                {STRINGS.billing.noHeld}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {held.map((bill) => {
              const totalsForBill = billTotals(
                bill.items || [],
                settings.taxPercent,
                bill.discountType,
                bill.discountValue,
              );
              return (
                <div
                  key={bill.id}
                  className="flex flex-wrap items-center gap-3 rounded-2xl border border-black/[0.07] bg-white p-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-[17px] uppercase leading-none">
                      {bill.customerName || 'Walk-in guest'}
                    </p>
                    <p className="mt-1 text-[9px] font-medium text-brand-muted">
                      {bill.tableNumber ? `Table ${bill.tableNumber} · ` : ''}
                      {(bill.items || []).reduce((sum, item) => sum + Number(item.qty || 0), 0)} items ·{' '}
                      {formatDateTimeIST(bill.createdAt)}
                    </p>
                  </div>
                  <p className="font-display text-[20px] text-brand-red">
                    {formatCurrency(totalsForBill.total)}
                  </p>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => resumeHeld(bill)}
                      disabled={Boolean(busy)}
                      className="font-display min-h-9 rounded-full bg-brand-black px-3.5 text-[9px] uppercase tracking-[0.06em] text-brand-cream disabled:opacity-50"
                    >
                      {busy === `resume-${bill.id}` ? <Loader2 size={13} className="animate-spin" /> : STRINGS.billing.resume}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteHeld(bill)}
                      disabled={Boolean(busy)}
                      className="grid h-9 w-9 place-items-center rounded-full border border-red-200 bg-red-50 text-red-700 disabled:opacity-50"
                      aria-label={`Delete held bill for ${bill.customerName || 'walk-in guest'}`}
                    >
                      <Trash2 size={13} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Modal>
    </div>
  );
}
