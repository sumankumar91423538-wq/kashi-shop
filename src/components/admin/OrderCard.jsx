import { motion } from 'framer-motion';
import {
  BellRing,
  CheckCheck,
  ChefHat,
  Clock3,
  FileText,
  Loader2,
  MapPin,
  Phone,
  Printer,
  UserRound,
  X,
} from 'lucide-react';
import { STATUS_LABELS, OLD_ORDER_MINUTES } from '../../config/constants';
import { STRINGS } from '../../config/strings';
import { formatCurrency, formatTimeIST, minutesSince, timeAgo } from '../../utils/format';

const TONE = {
  pending: {
    strip: 'bg-amber-400',
    chip: 'bg-amber-100 text-amber-950',
    button: 'bg-brand-black text-brand-cream hover:bg-brand-red',
    label: 'NEW',
  },
  preparing: {
    strip: 'bg-orange-500',
    chip: 'bg-orange-100 text-orange-950',
    button: 'bg-brand-red text-brand-cream hover:bg-brand-redDark',
    label: 'IN KITCHEN',
  },
  ready: {
    strip: 'bg-emerald-500',
    chip: 'bg-emerald-100 text-emerald-950',
    button: 'bg-emerald-700 text-white hover:bg-emerald-800',
    label: 'READY',
  },
  completed: {
    strip: 'bg-brand-black',
    chip: 'bg-brand-black text-brand-cream',
    button: '',
    label: 'DONE',
  },
  cancelled: {
    strip: 'bg-slate-300',
    chip: 'bg-slate-100 text-slate-600',
    button: '',
    label: 'CANCELLED',
  },
};

function IconAction({ icon: Icon, children, onClick, disabled, tone = 'plain', title }) {
  const classes =
    tone === 'danger'
      ? 'border-red-200 bg-red-50 text-red-700 hover:border-red-300 hover:bg-red-100'
      : 'border-black/10 bg-white text-brand-black hover:border-black/25 hover:bg-brand-cream';
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`inline-flex min-h-8 items-center justify-center gap-1.5 rounded-full border px-2.5 text-[8px] font-bold uppercase tracking-[0.06em] transition-colors disabled:opacity-45 ${classes}`}
    >
      <Icon size={12} strokeWidth={2.3} aria-hidden="true" />
      {children}
    </button>
  );
}

export default function OrderCard({
  order,
  onStatus,
  onCompleteRequest,
  onCancelRequest,
  onPrintBill,
  onPrintKot,
  busy = false,
}) {
  const tone = TONE[order.status] || TONE.pending;
  const items = Array.isArray(order.items) ? order.items : [];
  const count = items.reduce((sum, item) => sum + Number(item.qty || 0), 0);
  const isOld =
    ['pending', 'preparing'].includes(order.status) &&
    minutesSince(order.createdAt) >= OLD_ORDER_MINUTES;
  const isFresh =
    order.status === 'pending' && Date.now() - new Date(order.createdAt).getTime() < 60000;
  const normalizedNote = String(order.tableNote || '').trim();
  const tableNumber = String(
    order.tableNumber || normalizedNote.match(/table\s*(\d{1,3})/i)?.[1] || '',
  );
  const noteIsJustTable =
    Boolean(tableNumber) && new RegExp(`^table\\s*${tableNumber}$`, 'i').test(normalizedNote);
  const tableNoteExtra = normalizedNote && !noteIsJustTable ? normalizedNote : '';

  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`relative overflow-hidden rounded-[20px] border bg-white shadow-soft transition-colors ${
        isFresh ? 'new-order-glow border-brand-red/30' : 'border-black/[0.07]'
      }`}
      aria-label={`${order.token} ${tableNumber ? `Table ${tableNumber} ` : ''}${STATUS_LABELS[order.status] || order.status}`}
    >
      <span className={`block h-1.5 ${tone.strip}`} />
      <div className="p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-display text-[30px] leading-none tracking-[-0.01em] text-brand-black">
              {order.token || 'ORD-000'}
            </p>
            <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[8px] font-bold uppercase tracking-[0.09em] text-brand-muted">
              <Clock3 size={10} aria-hidden="true" /> {timeAgo(order.createdAt)}
              <span className="text-black/20">·</span>
              {formatTimeIST(order.createdAt)}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <span className={`rounded-full px-2 py-1 text-[7.5px] font-bold uppercase tracking-[0.1em] ${tone.chip}`}>
              {tone.label}
            </span>
            {isOld ? (
              <span className="rounded-full bg-red-50 px-2 py-1 text-[7px] font-bold uppercase tracking-[0.08em] text-red-700">
                {STRINGS.admin.oldOrder} {minutesSince(order.createdAt)}m
              </span>
            ) : null}
          </div>
        </div>

        <div className="mt-3 flex items-stretch gap-2">
          {tableNumber ? (
            <div
              className="flex w-[74px] shrink-0 flex-col justify-center rounded-2xl bg-brand-red px-2 py-2 text-brand-cream"
              aria-label={`Table ${tableNumber}`}
            >
              <span className="flex items-center gap-1 text-[6.5px] font-bold uppercase tracking-[0.13em] text-brand-cream/70">
                <MapPin size={8} aria-hidden="true" /> Table
              </span>
              <span className="font-display mt-0.5 text-[30px] leading-none">{tableNumber}</span>
            </div>
          ) : null}
          <div className="flex min-w-0 flex-1 items-start gap-2 rounded-2xl bg-brand-cream/55 px-3 py-2.5">
            <UserRound size={13} className="mt-0.5 shrink-0 text-brand-red" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11px] font-bold leading-snug text-brand-black">
                {order.customerName || STRINGS.admin.noCustomerName}
              </p>
              <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[8px] font-medium text-brand-muted">
                <span className="uppercase tracking-[0.08em]">
                  {order.orderType === 'dine-in' ? STRINGS.checkout.dineIn : STRINGS.checkout.takeaway}
                </span>
                <span className="text-black/20">·</span>
                <span className="uppercase tracking-[0.08em]">
                  {order.source === 'counter' ? 'Counter' : 'Self order'}
                </span>
              </p>
            </div>
            {order.phone ? (
              <a
                href={`tel:${order.phone}`}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-brand-black shadow-sm transition-colors hover:bg-brand-black hover:text-brand-cream"
                aria-label={`${STRINGS.admin.call} ${order.customerName}`}
              >
                <Phone size={12} aria-hidden="true" />
              </a>
            ) : null}
          </div>
        </div>

        <ul className="mt-3 space-y-1.5">
          {items.slice(0, 5).map((item, index) => (
            <li key={`${item.id}-${index}`} className="flex items-start gap-2 text-[10px] leading-snug">
              <span className="font-display grid h-5 w-5 shrink-0 place-items-center rounded-md bg-brand-cream text-[9px] text-brand-red">
                {item.qty}
              </span>
              <span className="min-w-0 flex-1 truncate font-medium text-brand-black">{item.name}</span>
              <span className="shrink-0 text-[9px] font-semibold tabular-nums text-brand-muted">
                {formatCurrency(Number(item.price || 0) * Number(item.qty || 0))}
              </span>
            </li>
          ))}
          {items.length > 5 ? (
            <li className="pl-7 text-[8px] font-bold uppercase tracking-[0.1em] text-brand-muted">
              +{items.length - 5} more {STRINGS.admin.itemsCount}
            </li>
          ) : null}
        </ul>

        {tableNoteExtra ? (
          <p className="mt-2.5 flex items-start gap-1.5 rounded-xl bg-brand-black/[0.045] px-2.5 py-2 text-[9px] font-semibold leading-snug text-brand-black">
            <MapPin size={11} className="mt-0.5 shrink-0 text-brand-red" aria-hidden="true" />
            <span className="line-clamp-2">{tableNoteExtra}</span>
          </p>
        ) : null}

        <div className="mt-3 flex items-end justify-between gap-2 border-t border-dashed border-black/10 pt-2.5">
          <div>
            <p className="text-[7.5px] font-bold uppercase tracking-[0.12em] text-brand-muted">
              {count} {count === 1 ? STRINGS.common.item : STRINGS.common.items} ·{' '}
              {order.paymentStatus === 'paid' ? 'Paid' : 'Unpaid'}
            </p>
            <p className="font-display mt-0.5 text-[24px] leading-none text-brand-black">
              {formatCurrency(order.total)}
            </p>
          </div>
          <span
            className={`rounded-full px-2 py-1 text-[7px] font-bold uppercase tracking-[0.08em] ${
              order.paymentStatus === 'paid'
                ? 'bg-emerald-100 text-emerald-900'
                : 'bg-amber-100 text-amber-900'
            }`}
          >
            {order.paymentStatus === 'paid' ? `PAID · ${order.paymentMode}` : order.paymentMode}
          </span>
        </div>

        {['pending', 'preparing', 'ready'].includes(order.status) ? (
          <div className="mt-3">
            <button
              type="button"
              onClick={() => {
                if (order.status === 'pending') onStatus?.(order, 'preparing');
                else if (order.status === 'preparing') onStatus?.(order, 'ready');
                else onCompleteRequest?.(order);
              }}
              disabled={busy}
              className={`font-display inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-full px-3 text-[10px] uppercase tracking-[0.07em] transition-colors disabled:opacity-50 ${tone.button}`}
            >
              {busy ? (
                <Loader2 size={14} className="animate-spin" aria-hidden="true" />
              ) : order.status === 'pending' ? (
                <ChefHat size={14} aria-hidden="true" />
              ) : order.status === 'preparing' ? (
                <BellRing size={14} aria-hidden="true" />
              ) : (
                <CheckCheck size={14} aria-hidden="true" />
              )}
              {order.status === 'pending'
                ? STRINGS.admin.acceptPrepare
                : order.status === 'preparing'
                  ? STRINGS.admin.markReady
                  : STRINGS.admin.completePaid}
            </button>
          </div>
        ) : null}

        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <IconAction icon={Printer} onClick={() => onPrintBill?.(order)} title={STRINGS.admin.printBill}>
            {STRINGS.admin.printBill}
          </IconAction>
          {['pending', 'preparing'].includes(order.status) ? (
            <IconAction icon={FileText} onClick={() => onPrintKot?.(order)} title={STRINGS.admin.printKot}>
              {STRINGS.admin.printKot}
            </IconAction>
          ) : null}
          {['pending', 'preparing', 'ready'].includes(order.status) ? (
            <IconAction
              icon={X}
              onClick={() => onCancelRequest?.(order)}
              disabled={busy}
              tone="danger"
              title={STRINGS.admin.cancelOrder}
            >
              {STRINGS.admin.cancelOrder}
            </IconAction>
          ) : null}
        </div>
      </div>
    </motion.article>
  );
}
