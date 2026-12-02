import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AlertTriangle, ArrowLeft, ArrowRight, ShieldCheck, ShoppingBag, Sparkles } from 'lucide-react';
import CheckoutForm from '../components/customer/CheckoutForm';
import OrderSummaryCard from '../components/customer/OrderSummaryCard';
import PaymentMethodCard from '../components/customer/PaymentMethodCard';
import PillButton from '../components/ui/PillButton';
import EmptyState from '../components/ui/EmptyState';
import DoodlePattern from '../components/ui/DoodlePattern';
import { useMenu } from '../hooks/useMenu';
import { useSettings } from '../hooks/useSettings';
import useSound from '../hooks/useSound';
import { useCartStore } from '../store/useCartStore';
import DB from '../data/db';
import { LAST_ORDER_KEY } from '../config/constants';
import { STRINGS } from '../config/strings';
import { vibrate } from '../utils/alerts';
import { calculateTotals, formatCurrency } from '../utils/format';
import {
  isValidIndianPhone,
  isValidName,
  isValidNote,
  normalizePhone,
} from '../utils/validators';

export default function Checkout() {
  const navigate = useNavigate();
  const { menu, loading } = useMenu();
  const { settings } = useSettings();
  const { playSuccess } = useSound({ enabled: true });
  const items = useCartStore((state) => state.items);
  const customer = useCartStore((state) => state.customer);
  const setCustomer = useCartStore((state) => state.setCustomer);
  const setQty = useCartStore((state) => state.setQty);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);
  const setLastOrder = useCartStore((state) => state.setLastOrder);

  const [tip, setTip] = useState(0);
  const [paymentMode, setPaymentMode] = useState('Pay at Counter');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const lines = useMemo(
    () =>
      items.map((line) => {
        const live = menu.find((entry) => entry.id === line.id);
        const stale = !loading && (!live || !live.available);
        return {
          ...line,
          name: live?.name || line.name,
          price: Number(live?.price ?? line.price),
          category: live?.category,
          image: live?.image,
          stale,
        };
      }),
    [items, loading, menu],
  );

  const unavailable = lines.filter((line) => line.stale);
  const totals = calculateTotals({ items: lines, taxPercent: settings.taxPercent, tip });
  const count = lines.reduce((sum, line) => sum + line.qty, 0);
  const tableHint = customer.tableNote?.trim();

  const validate = () => {
    const next = {};
    if (!isValidName(customer.name)) next.name = STRINGS.validation.name;
    if (!isValidIndianPhone(customer.phone)) next.phone = STRINGS.validation.phone;
    if (!isValidNote(customer.tableNote)) next.tableNote = STRINGS.validation.note;
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleField = (field, value) => {
    setCustomer({ [field]: value });
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submittingRef.current) {
      toast.error(STRINGS.errors.checkoutBusy);
      return;
    }
    if (loading) {
      toast.error(STRINGS.checkout.syncing);
      return;
    }
    if (!lines.length) return;
    if (!validate()) {
      toast.error(STRINGS.validation.checkFields);
      return;
    }
    if (unavailable.length) {
      toast.error(STRINGS.checkout.unavailableBlocked);
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    try {
      const order = await DB.addOrder({
        customerName: customer.name.trim(),
        phone: normalizePhone(customer.phone),
        orderType: customer.orderType,
        tableNote: customer.tableNote.trim(),
        tableNumber: customer.tableNumber || (customer.tableNote.match(/^table\s+(\d{1,2})$/i)?.[1] ?? ''),
        items: lines.map((line) => ({
          id: line.id,
          name: line.name,
          price: line.price,
          qty: line.qty,
        })),
        subtotal: totals.subtotal,
        tax: totals.tax,
        discount: 0,
        tip: totals.tip,
        total: totals.total,
        status: 'pending',
        source: 'customer',
        paymentMode,
        paymentStatus: 'pending',
      });
      try {
        window.sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order));
      } catch {
        // The live order is still reachable through the tracker.
      }
      setLastOrder(order.token);
      clearCart({ keepCustomer: true });
      setTip(0);
      // The submit tap is the gesture: play the confirmation chime and buzz
      // immediately so the customer knows the kitchen received the order.
      void playSuccess();
      vibrate([80, 50, 120]);
      toast.success(`${STRINGS.checkout.success} ${order.token}`);
      navigate(`/track/${order.token}?placed=1`);
    } catch (error) {
      toast.error(error?.message || STRINGS.errors.orderSave);
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const clearUnavailable = () => {
    unavailable.forEach((line) => removeItem(line.id));
    toast.success('Updated your cart for the live menu.');
  };

  if (!items.length) {
    return (
      <div className="min-h-full bg-brand-cream">
        <header className="relative overflow-hidden bg-brand-red px-5 pb-9 pt-9 text-brand-cream on-red">
          <DoodlePattern className="text-white opacity-[0.14]" />
          <div className="relative z-10 flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="grid h-11 w-11 place-items-center rounded-full border border-white/25 bg-white/10"
              aria-label={STRINGS.common.back}
            >
              <ArrowLeft size={20} aria-hidden="true" />
            </button>
            <p className="font-display text-[10px] uppercase tracking-[0.24em] text-brand-cream/70">
              {STRINGS.checkout.kicker}
            </p>
            <span className="h-11 w-11" />
          </div>
          <div className="relative z-10 mt-7">
            <h1 className="font-display text-[52px] leading-[0.85]">{STRINGS.checkout.title}</h1>
            <p className="mt-3 max-w-[260px] text-[11px] leading-relaxed text-brand-cream/70">
              {STRINGS.checkout.emptyText}
            </p>
          </div>
        </header>
        <main className="px-5 pb-10 pt-6">
          <EmptyState
            icon={ShoppingBag}
            title={STRINGS.checkout.emptyTitle}
            text={STRINGS.checkout.emptyText}
            action={
              <PillButton variant="black" trailingIcon={ArrowRight} onClick={() => navigate('/explore')}>
                {STRINGS.checkout.browse}
              </PillButton>
            }
          />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-brand-red pb-2">
      <header className="relative overflow-hidden px-5 pb-8 pt-9 text-brand-cream on-red">
        <DoodlePattern className="text-white opacity-[0.14]" />
        <div className="relative z-10 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="grid h-11 w-11 place-items-center rounded-full border border-white/25 bg-white/10 transition-colors hover:bg-white/20"
            aria-label={STRINGS.common.back}
          >
            <ArrowLeft size={20} aria-hidden="true" />
          </button>
          <div className="text-center">
            <p className="font-display text-[9px] uppercase tracking-[0.25em] text-brand-cream/65">
              {STRINGS.checkout.kicker}
            </p>
            <p className="font-display mt-1 text-[14px] uppercase tracking-[0.1em]">
              {settings.shopName}
            </p>
          </div>
          <span className="grid h-11 w-11 place-items-center rounded-full border border-white/25 bg-brand-cream font-display text-[14px] text-brand-red">
            {count}
          </span>
        </div>

        <div className="relative z-10 mt-7 flex items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-[clamp(48px,15vw,64px)] leading-[0.83]">
              {STRINGS.checkout.title}
            </h1>
            <p className="mt-3 max-w-[230px] text-[11px] font-medium leading-relaxed text-brand-cream/75">
              {STRINGS.checkout.secure}
            </p>
          </div>
          <div className="grid h-[86px] w-[86px] -rotate-6 place-items-center rounded-full border border-brand-cream/35 bg-brand-cream text-center text-brand-red shadow-card">
            <span className="font-display text-[10px] uppercase leading-[1.05] tracking-[0.05em]">
              Hot
              <br />
              food
              <br />
              soon
            </span>
            <span className="absolute inset-1 rounded-full border border-dashed border-brand-red/30" />
          </div>
        </div>

        <div className="relative z-10 mt-5 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-black px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-brand-cream">
            <Sparkles size={11} aria-hidden="true" /> {count} {count === 1 ? STRINGS.common.item : STRINGS.common.items}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.12em]">
            <ShieldCheck size={11} aria-hidden="true" /> Pay at counter
          </span>
          {tableHint ? (
            <span className="inline-flex max-w-[150px] items-center truncate rounded-full bg-brand-cream px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.1em] text-brand-red">
              {tableHint}
            </span>
          ) : null}
        </div>
      </header>

      <form
        onSubmit={handleSubmit}
        className="relative z-10 rounded-t-[32px] bg-brand-cream px-5 pb-4 pt-5"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="font-display text-[9px] uppercase tracking-[0.2em] text-brand-muted">
              Step 02 / 02
            </p>
            <p className="font-display mt-1 text-[22px] leading-none">Almost eating.</p>
          </div>
          <p className="max-w-[130px] text-right text-[9px] font-medium leading-snug text-brand-muted">
            Live prices & stock are checked one last time.
          </p>
        </div>

        {loading ? (
          <div className="mb-4 flex items-center gap-2 rounded-2xl bg-white px-3.5 py-3 text-[10px] font-medium text-brand-muted shadow-soft">
            <span className="h-3 w-3 shrink-0 animate-spin rounded-full border-2 border-brand-red/25 border-t-brand-red" />
            {STRINGS.checkout.syncing}
          </div>
        ) : null}

        {unavailable.length ? (
          <div className="mb-4 flex items-start gap-2.5 rounded-[20px] border border-amber-300 bg-amber-50 px-3.5 py-3 text-[10px] font-medium leading-snug text-amber-950">
            <AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
            <div className="flex-1">
              <p className="font-bold uppercase tracking-[0.08em]">{STRINGS.checkout.stockChanged}</p>
              <p className="mt-1">
                {unavailable.map((line) => line.name).join(', ')} · {STRINGS.cart.unavailableHint}
              </p>
              <button
                type="button"
                onClick={clearUnavailable}
                className="mt-2 min-h-8 rounded-full bg-brand-black px-3 text-[9px] font-bold uppercase tracking-[0.08em] text-brand-cream"
              >
                Remove unavailable
              </button>
            </div>
          </div>
        ) : null}

        <div className="space-y-4">
          <CheckoutForm
            form={customer}
            errors={errors}
            onChange={handleField}
            onOrderType={(orderType) => setCustomer({ orderType })}
          />
          <PaymentMethodCard value={paymentMode} onChange={setPaymentMode} total={totals.total} />
          <OrderSummaryCard
            lines={lines}
            totals={totals}
            tip={tip}
            onTipChange={setTip}
            onQtyChange={setQty}
            onRemove={removeItem}
          />
        </div>

        <div className="sticky bottom-0 z-30 -mx-5 mt-4 border-t border-black/10 bg-brand-cream/95 px-5 pb-3 pt-3 backdrop-blur-md safe-bottom">
          <PillButton
            type="submit"
            variant="red"
            size="lg"
            loading={submitting}
            disabled={loading || unavailable.length > 0 || !lines.length}
            trailingIcon={submitting ? undefined : ArrowRight}
          >
            {submitting ? STRINGS.checkout.placing : `${STRINGS.checkout.placeOrder} · ${formatCurrency(totals.total)}`}
          </PillButton>
          <p className="mt-2 text-center text-[9px] font-medium text-brand-muted">
            {STRINGS.checkout.secure}
          </p>
        </div>
      </form>
    </div>
  );
}
