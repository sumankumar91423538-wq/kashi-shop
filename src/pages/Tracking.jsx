import { useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Clock3,
  MapPin,
  Phone,
  ReceiptText,
  RotateCcw,
  UtensilsCrossed,
} from 'lucide-react';
import StatusTracker from '../components/customer/StatusTracker';
import OrderDoneSheet from '../components/customer/OrderDoneSheet';
import EmptyState from '../components/ui/EmptyState';
import PillButton from '../components/ui/PillButton';
import DoodlePattern from '../components/ui/DoodlePattern';
import Skeleton from '../components/ui/Skeleton';
import useOrderTracker from '../hooks/useOrderTracker';
import { useSettings } from '../hooks/useSettings';
import { useCartStore } from '../store/useCartStore';
import { LAST_ORDER_KEY, STATUS_LABELS } from '../config/constants';
import { STRINGS } from '../config/strings';
import {
  formatCurrency,
  formatDateIST,
  formatTimeIST,
  formatDateTimeIST,
} from '../utils/format';

const ORDER_TYPE_LABELS = {
  'dine-in': 'Dine-in',
  takeaway: 'Takeaway',
  'walk-in': 'Walk-in',
};

function readSnapshot() {
  try {
    const raw = window.sessionStorage.getItem(LAST_ORDER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.token ? parsed : null;
  } catch {
    return null;
  }
}

export default function Tracking() {
  const { token: routeToken } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const lastOrderToken = useCartStore((state) => state.lastOrderToken);
  const { settings } = useSettings();
  const snapshot = useMemo(() => readSnapshot(), []);

  const token = String(routeToken === 'last' ? lastOrderToken : routeToken || '').replace(/^#/, '');
  const { order: trackedOrder, loading } = useOrderTracker(token);
  const placed = new URLSearchParams(location.search).get('placed') === '1';

  const localOrder = useMemo(() => {
    if (!snapshot || !token) return null;
    const snapshotToken = String(snapshot.token || '').replace(/^#/, '').toLowerCase();
    if (snapshotToken !== token.toLowerCase() && snapshot.id !== token) return null;
    return snapshot;
  }, [snapshot, token]);

  const order = trackedOrder || localOrder;

  if (!token) {
    return (
      <NotFound
        title={STRINGS.tracking.notFound}
        text="Open your latest order from the home screen or scan the QR on your table again."
        onHome={() => navigate('/')}
      />
    );
  }

  if (loading && !order) {
    return (
      <div className="min-h-full bg-brand-cream px-5 pb-10 pt-10">
        <Skeleton className="h-11 w-11" rounded="rounded-full" />
        <Skeleton className="mt-8 h-10 w-3/4" rounded="rounded-xl" />
        <Skeleton className="mt-3 h-4 w-1/2" rounded="rounded-md" />
        <Skeleton className="mt-8 h-[270px] w-full" rounded="rounded-[28px]" />
        <Skeleton className="mt-4 h-40 w-full" rounded="rounded-[24px]" />
      </div>
    );
  }

  if (!order) {
    return (
      <NotFound
        title={STRINGS.tracking.notFound}
        text={STRINGS.tracking.notFoundText}
        onHome={() => navigate('/')}
      />
    );
  }

  if (placed) {
    return (
      <OrderDoneSheet
        order={order}
        onTrack={() => navigate(`/track/${order.token}`, { replace: true })}
        onAnother={() => navigate('/explore')}
      />
    );
  }

  const live = ['pending', 'preparing', 'ready'].includes(order.status);
  const items = Array.isArray(order.items) ? order.items : [];
  const count = items.reduce((sum, line) => sum + Number(line.qty || 0), 0);
  const isCancelled = order.status === 'cancelled';
  const normalizedNote = String(order.tableNote || '').trim();
  const tableNumber = String(
    order.tableNumber || normalizedNote.match(/table\s*(\d{1,3})/i)?.[1] || '',
  );
  const noteIsJustTable =
    Boolean(tableNumber) && new RegExp(`^table\\s*${tableNumber}$`, 'i').test(normalizedNote);
  const tableNoteExtra = normalizedNote && !noteIsJustTable ? normalizedNote : '';
  const tableChip = tableNumber ? `Table ${tableNumber}` : normalizedNote;

  return (
    <div className="min-h-full bg-brand-cream pb-10">
      <header className="relative overflow-hidden bg-brand-red px-5 pb-10 pt-9 text-brand-cream on-red">
        <DoodlePattern className="text-white opacity-[0.14]" />
        <div className="relative z-10 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="grid h-11 w-11 place-items-center rounded-full border border-white/25 bg-white/10 transition-colors hover:bg-white/20"
            aria-label={STRINGS.common.back}
          >
            <ArrowLeft size={20} aria-hidden="true" />
          </button>
          <div className="text-center">
            <p className="font-display text-[9px] uppercase tracking-[0.25em] text-brand-cream/65">
              {STRINGS.tracking.kicker}
            </p>
            <p className="font-display mt-1 text-[13px] uppercase tracking-[0.1em]">
              {settings.shopName}
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.12em] ${
              live ? 'bg-brand-cream text-brand-red' : 'border border-white/25 bg-white/10 text-brand-cream'
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${live ? 'animate-pulse bg-brand-red' : 'bg-brand-cream/60'}`} />
            {live ? STRINGS.tracking.live : STATUS_LABELS[order.status] || 'Closed'}
          </span>
        </div>

        <div className="relative z-10 mt-7">
          <p className="font-display text-[9px] uppercase tracking-[0.22em] text-brand-cream/65">
            {STRINGS.tracking.orderToken}
          </p>
          <h1 className="font-display mt-1 text-[clamp(49px,16vw,68px)] leading-[0.84] tracking-[-0.015em]">
            #{order.token || token}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-[9px] font-bold uppercase tracking-[0.1em]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-black px-3 py-1.5 text-brand-cream">
              <Clock3 size={11} aria-hidden="true" /> {formatTimeIST(order.createdAt)}
            </span>
            <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5">
              {ORDER_TYPE_LABELS[order.orderType] || 'Takeaway'}
            </span>
            {tableChip ? (
              <span className="max-w-[170px] truncate rounded-full border border-white/20 bg-white/10 px-3 py-1.5">
                {tableChip}
              </span>
            ) : null}
          </div>
        </div>

        <div className="absolute -right-6 top-24 z-10 h-24 w-24 rotate-[-14deg] rounded-[34%_66%_52%_48%/54%_42%_58%_46%] border border-white/20 bg-white/5" />
      </header>

      <main className="relative z-10 -mt-5 space-y-4 rounded-t-[32px] bg-brand-cream px-5 pb-8 pt-5">
        <StatusTracker status={order.status} />

        <section className="rounded-[26px] bg-white p-4 shadow-soft" aria-labelledby="track-order-summary">
          <div className="flex items-center justify-between gap-3">
            <h2
              id="track-order-summary"
              className="font-display flex items-center gap-2 text-[15px] uppercase"
            >
              <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-black text-brand-cream">
                <ReceiptText size={15} strokeWidth={2.1} aria-hidden="true" />
              </span>
              {STRINGS.tracking.summary}
            </h2>
            <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-brand-muted">
              {count} {count === 1 ? STRINGS.common.item : STRINGS.common.items}
            </span>
          </div>

          <div className="mt-2">
            {items.map((line, index) => (
              <div
                key={`${line.id}-${index}`}
                className="flex items-start gap-3 border-b border-black/[0.07] py-3 last:border-b-0"
              >
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-cream font-display text-[11px] text-brand-red">
                  {line.qty}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display line-clamp-1 text-[15px] uppercase leading-none">
                    {line.name}
                  </p>
                  <p className="mt-1 text-[9px] font-medium text-brand-muted">
                    {formatCurrency(line.price)} each
                  </p>
                </div>
                <p className="font-display shrink-0 text-[15px] leading-none text-brand-red">
                  {formatCurrency(Number(line.price || 0) * Number(line.qty || 0))}
                </p>
              </div>
            ))}
          </div>

          <dl className="mt-3 space-y-2 border-t border-dashed border-black/15 pt-3 text-[11px]">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-brand-muted">{STRINGS.checkout.amount}</dt>
              <dd className="font-semibold">{formatCurrency(order.subtotal)}</dd>
            </div>
            {Number(order.tax) > 0 ? (
              <div className="flex items-center justify-between gap-3">
                <dt className="text-brand-muted">{STRINGS.checkout.tax}</dt>
                <dd className="font-semibold">{formatCurrency(order.tax)}</dd>
              </div>
            ) : null}
            {Number(order.tip) > 0 ? (
              <div className="flex items-center justify-between gap-3">
                <dt className="text-brand-muted">{STRINGS.checkout.tip}</dt>
                <dd className="font-semibold">{formatCurrency(order.tip)}</dd>
              </div>
            ) : null}
            {Number(order.discount) > 0 ? (
              <div className="flex items-center justify-between gap-3">
                <dt className="text-brand-muted">{STRINGS.cart.discount}</dt>
                <dd className="font-semibold text-emerald-700">−{formatCurrency(order.discount)}</dd>
              </div>
            ) : null}
            <div className="flex items-end justify-between gap-3 border-t border-black/10 pt-2.5">
              <dt className="font-display text-[15px] uppercase">{STRINGS.tracking.totalPaid}</dt>
              <dd className="font-display text-[26px] leading-none text-brand-red">
                {formatCurrency(order.total)}
              </dd>
            </div>
          </dl>
        </section>

        <section className="rounded-[24px] border border-black/[0.07] bg-white px-4 py-3.5 shadow-soft">
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-red/10 text-brand-red">
              <UtensilsCrossed size={16} aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[8px] font-bold uppercase tracking-[0.16em] text-brand-muted">
                {STRINGS.tracking.for}
              </p>
              <p className="font-display mt-0.5 truncate text-[14px] uppercase leading-none">
                {order.customerName || STRINGS.admin.noCustomerName}
              </p>
              <p className="mt-1 text-[9px] font-medium text-brand-muted">
                {order.paymentMode} ·{' '}
                {order.paymentStatus === 'paid' ? 'Paid' : 'Payment pending at counter'}
              </p>
            </div>
            <p className="shrink-0 text-right text-[8px] font-bold uppercase leading-relaxed tracking-[0.1em] text-brand-muted">
              {formatDateIST(order.createdAt, { year: undefined })}
              <br />
              {formatTimeIST(order.createdAt)}
            </p>
          </div>
          {tableNumber ? (
            <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-brand-red px-3.5 py-2.5 text-brand-cream">
              <span className="inline-flex items-center gap-1.5 text-[8px] font-bold uppercase tracking-[0.15em] text-brand-cream/75">
                <MapPin size={12} aria-hidden="true" /> {STRINGS.admin.tableNo}
              </span>
              <span className="font-display text-[24px] leading-none">{tableNumber}</span>
            </div>
          ) : normalizedNote ? (
            <p className="mt-3 flex items-center gap-2 rounded-2xl bg-brand-cream px-3 py-2 text-[10px] font-medium text-brand-black">
              <MapPin size={13} className="shrink-0 text-brand-red" aria-hidden="true" />
              {normalizedNote}
            </p>
          ) : null}
          {tableNoteExtra ? (
            <p className="mt-2 flex items-center gap-2 rounded-2xl bg-brand-cream px-3 py-2 text-[10px] font-medium text-brand-black">
              <MapPin size={13} className="shrink-0 text-brand-red" aria-hidden="true" />
              {tableNoteExtra}
            </p>
          ) : null}
          <p className="mt-2.5 flex items-center gap-1.5 text-[8px] font-medium uppercase tracking-[0.1em] text-brand-muted">
            <Clock3 size={10} aria-hidden="true" /> {STRINGS.tracking.placedAt}{' '}
            {formatDateTimeIST(order.createdAt)}
          </p>
        </section>

        <div className="grid gap-2 pt-1">
          <PillButton variant="red" trailingIcon={ArrowRight} onClick={() => navigate('/explore')}>
            {STRINGS.done.another}
          </PillButton>
          <div className="grid grid-cols-2 gap-2">
            {settings.phone ? (
              <a
                href={`tel:${String(settings.phone).replace(/\s/g, '')}`}
                className="font-display inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-black bg-transparent px-4 text-[11px] uppercase tracking-[0.04em] transition-colors hover:bg-black hover:text-brand-cream"
              >
                <Phone size={15} aria-hidden="true" /> {STRINGS.tracking.callShop}
              </a>
            ) : null}
            <button
              type="button"
              onClick={() => navigate('/')}
              className="font-display inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-black/10 bg-white px-4 text-[11px] uppercase tracking-[0.04em] text-brand-black transition-colors hover:border-black"
            >
              <RotateCcw size={14} aria-hidden="true" /> {STRINGS.tracking.home}
            </button>
          </div>
        </div>

        {isCancelled ? (
          <p className="rounded-2xl bg-slate-100 px-4 py-3 text-[10px] font-medium leading-relaxed text-slate-600">
            {STRINGS.tracking.cancelledText}
          </p>
        ) : null}
      </main>
    </div>
  );
}

function NotFound({ title, text, onHome }) {
  return (
    <div className="min-h-full bg-brand-cream">
      <header className="relative overflow-hidden bg-brand-red px-5 pb-9 pt-9 text-brand-cream on-red">
        <DoodlePattern className="text-white opacity-[0.14]" />
        <div className="relative z-10">
          <p className="font-display text-[9px] uppercase tracking-[0.25em] text-brand-cream/65">
            {STRINGS.tracking.kicker}
          </p>
          <h1 className="font-display mt-2 text-[46px] leading-[0.86]">{STRINGS.tracking.title}</h1>
        </div>
      </header>
      <main className="px-5 pb-10 pt-6">
        <EmptyState
          icon={ReceiptText}
          title={title}
          text={text}
          action={
            <PillButton variant="black" trailingIcon={ArrowRight} onClick={onHome}>
              {STRINGS.tracking.home}
            </PillButton>
          }
        />
      </main>
    </div>
  );
}
