import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
  BellRing,
  ChefHat,
  IndianRupee,
  PackageCheck,
  Plus,
  ReceiptText,
  Sparkles,
} from 'lucide-react';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import StatCard from '../../components/admin/StatCard';
import OrderCard from '../../components/admin/OrderCard';
import CompleteOrderModal from '../../components/admin/CompleteOrderModal';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import { useAdminData } from '../../context/AdminDataContext';
import DB from '../../data/db';
import { printBill, printKOT } from '../../utils/printBill';
import { boardCounts, summariseToday } from '../../utils/analytics';
import { formatCurrency, isTodayIST, minutesSince } from '../../utils/format';
import { BOARD_COLUMNS, SIMULATED_NAMES } from '../../config/constants';
import { STRINGS } from '../../config/strings';

const COLUMN_STYLE = {
  pending: {
    dot: 'bg-amber-400',
    count: 'bg-amber-400 text-brand-black',
    empty: 'border-amber-200 bg-amber-50/50',
  },
  preparing: {
    dot: 'bg-orange-500',
    count: 'bg-orange-500 text-white',
    empty: 'border-orange-200 bg-orange-50/40',
  },
  ready: {
    dot: 'bg-emerald-500',
    count: 'bg-emerald-600 text-white',
    empty: 'border-emerald-200 bg-emerald-50/40',
  },
  completed: {
    dot: 'bg-brand-black',
    count: 'bg-brand-black text-brand-cream',
    empty: 'border-black/10 bg-black/[0.02]',
  },
};

function EmptyColumn({ column }) {
  return (
    <div className={`grid min-h-[170px] place-items-center rounded-[18px] border border-dashed p-4 text-center ${COLUMN_STYLE[column].empty}`}>
      <div>
        <span className="mx-auto grid h-9 w-9 place-items-center rounded-full bg-white/80 text-brand-muted">
          <ReceiptText size={15} aria-hidden="true" />
        </span>
        <p className="font-display mt-2 text-[12px] uppercase leading-tight text-brand-muted">
          {STRINGS.admin.noColumnOrders}
        </p>
      </div>
    </div>
  );
}

export default function LiveOrders() {
  const { orders = [], ordersLoading, menu = [], settings } = useAdminData();
  const [activeColumn, setActiveColumn] = useState('pending');
  const [busyId, setBusyId] = useState('');
  const [paymentOrder, setPaymentOrder] = useState(null);
  const [completing, setCompleting] = useState(false);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [simulating, setSimulating] = useState(false);

  const counts = boardCounts(orders);
  const today = summariseToday(orders);
  const liveCount = counts.pending + counts.preparing + counts.ready;

  const columns = useMemo(
    () =>
      BOARD_COLUMNS.map((column) => {
        let list = orders.filter((order) => order.status === column.id);
        if (column.id === 'completed') {
          list = list.filter((order) => isTodayIST(order.createdAt));
        }
        list = [...list].sort((a, b) =>
          column.id === 'completed'
            ? new Date(b.createdAt) - new Date(a.createdAt)
            : new Date(a.createdAt) - new Date(b.createdAt),
        );
        return { ...column, list };
      }),
    [orders],
  );

  const cancelledToday = orders.filter(
    (order) => order.status === 'cancelled' && isTodayIST(order.createdAt),
  );

  const updateStatus = async (order, status) => {
    if (!order || busyId) return;
    setBusyId(order.id);
    try {
      await DB.updateOrder(order.id, { status });
      toast.success(STRINGS.admin.toastUpdated);
    } catch (error) {
      toast.error(error?.message || STRINGS.errors.generic);
    } finally {
      setBusyId('');
    }
  };

  const completeOrder = async (mode) => {
    if (!paymentOrder || completing) return;
    setCompleting(true);
    try {
      await DB.updateOrder(paymentOrder.id, {
        status: 'completed',
        paymentStatus: 'paid',
        paymentMode: mode,
      });
      toast.success(STRINGS.admin.toastCompleted);
      setPaymentOrder(null);
    } catch (error) {
      toast.error(error?.message || STRINGS.errors.generic);
    } finally {
      setCompleting(false);
    }
  };

  const cancelOrder = async () => {
    if (!cancelTarget || cancelling) return;
    setCancelling(true);
    try {
      await DB.updateOrder(cancelTarget.id, { status: 'cancelled' });
      toast.success(STRINGS.admin.toastCancelled);
      setCancelTarget(null);
    } catch (error) {
      toast.error(error?.message || STRINGS.errors.generic);
    } finally {
      setCancelling(false);
    }
  };

  const simulateOrder = async () => {
    if (simulating) return;
    const available = menu.filter((item) => item.available);
    if (!available.length) {
      toast.error('The live menu has no available items right now.');
      return;
    }
    setSimulating(true);
    try {
      const shuffled = [...available].sort(() => Math.random() - 0.5);
      const chosen = shuffled.slice(0, 1 + Math.floor(Math.random() * Math.min(3, shuffled.length)));
      const items = chosen.map((item) => ({
        id: item.id,
        name: item.name,
        price: Number(item.price) || 0,
        qty: 1 + Math.floor(Math.random() * 2),
      }));
      const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
      const tax = Math.round((subtotal * Number(settings.taxPercent || 0)) / 100);
      const customerName =
        SIMULATED_NAMES[Math.floor(Math.random() * SIMULATED_NAMES.length)] || 'Aarav Sharma';
      const tableNote = ['Table 2', 'Table 5', 'Counter pickup', 'Birthday order', ''][
        Math.floor(Math.random() * 5)
      ];
      await DB.addOrder({
        customerName,
        phone: `9${Math.floor(100000000 + Math.random() * 899999999)}`,
        orderType: tableNote.startsWith('Table') ? 'dine-in' : 'takeaway',
        tableNote,
        items,
        subtotal,
        tax,
        tip: 0,
        discount: 0,
        total: subtotal + tax,
        status: 'pending',
        source: 'customer',
        paymentMode: 'Pay at Counter',
        paymentStatus: 'pending',
      });
      toast.success(STRINGS.admin.simulateToast);
    } catch (error) {
      toast.error(error?.message || STRINGS.errors.orderSave);
    } finally {
      setSimulating(false);
    }
  };

  return (
    <div className="space-y-5">
      <AdminPageHeader
        kicker={STRINGS.admin.ordersKicker}
        title={STRINGS.admin.orders}
        subtitle={STRINGS.admin.liveSub}
        aside={
          <span className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-white px-3 text-[9px] font-bold uppercase tracking-[0.1em] text-brand-black shadow-soft">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
              <span className="relative h-1.5 w-1.5 rounded-full bg-emerald-600" />
            </span>
            {liveCount} live
          </span>
        }
        actions={
          <button
            type="button"
            onClick={simulateOrder}
            disabled={simulating}
            className="font-display inline-flex min-h-11 items-center gap-2 rounded-full bg-brand-black px-5 text-[10px] uppercase tracking-[0.08em] text-brand-cream transition-colors hover:bg-brand-red disabled:opacity-50"
          >
            {simulating ? (
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            ) : (
              <Plus size={15} strokeWidth={2.6} aria-hidden="true" />
            )}
            {STRINGS.admin.simulate}
          </button>
        }
      />

      <div className="grid grid-cols-2 gap-2.5 xl:grid-cols-4">
        <StatCard
          label="New orders"
          value={counts.pending}
          hint="Waiting to be accepted"
          icon={Sparkles}
          tone="amber"
        />
        <StatCard
          label="In the kitchen"
          value={counts.preparing}
          hint="Currently cooking"
          icon={ChefHat}
          tone="red"
        />
        <StatCard
          label="Ready to pick up"
          value={counts.ready}
          hint="Call the token"
          icon={BellRing}
          tone="green"
        />
        <StatCard
          label="Sales today"
          value={formatCurrency(today.revenue)}
          hint={`${today.paidCount} paid · ${today.orders} orders`}
          icon={IndianRupee}
          tone="black"
        />
      </div>

      <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1 md:hidden" role="tablist" aria-label="Order columns">
        {columns.map((column) => {
          const selected = activeColumn === column.id;
          return (
            <button
              key={column.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveColumn(column.id)}
              className={`font-display inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full px-3.5 text-[9px] uppercase tracking-[0.06em] transition-colors ${
                selected ? 'bg-brand-black text-brand-cream' : 'bg-white text-brand-black'
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${COLUMN_STYLE[column.id].dot}`} />
              {column.short}
              <span
                className={`grid h-4 min-w-4 place-items-center rounded-full px-1 text-[8px] ${
                  selected ? 'bg-brand-red text-white' : 'bg-brand-cream text-brand-black'
                }`}
              >
                {column.list.length}
              </span>
            </button>
          );
        })}
      </div>

      {ordersLoading ? (
        <div className="grid min-h-[260px] place-items-center rounded-[24px] border border-dashed border-black/15 bg-white/50">
          <div className="text-center">
            <span className="mx-auto block h-7 w-7 animate-spin rounded-full border-2 border-brand-red/20 border-t-brand-red" />
            <p className="font-display mt-3 text-[14px] uppercase text-brand-muted">
              {STRINGS.admin.loadingBoard}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid items-start gap-3 md:grid-cols-2 2xl:grid-cols-4">
          {columns.map((column) => (
            <section
              key={column.id}
              aria-labelledby={`column-${column.id}`}
              className={`${activeColumn === column.id ? 'block' : 'hidden'} rounded-[22px] bg-black/[0.025] p-2.5 md:block`}
            >
              <header className="flex items-center justify-between gap-2 px-1 pb-2.5">
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${COLUMN_STYLE[column.id].dot}`} />
                  <h2
                    id={`column-${column.id}`}
                    className="font-display text-[11px] uppercase tracking-[0.06em] text-brand-black"
                  >
                    {column.label}
                  </h2>
                </div>
                <span
                  className={`grid h-5 min-w-5 place-items-center rounded-full px-1.5 font-display text-[10px] ${COLUMN_STYLE[column.id].count}`}
                >
                  {column.list.length}
                </span>
              </header>
              <div className="space-y-2.5">
                {column.list.length ? (
                  column.list.map((order) => (
                    <OrderCard
                      key={order.id}
                      order={order}
                      busy={busyId === order.id}
                      onStatus={updateStatus}
                      onCompleteRequest={setPaymentOrder}
                      onCancelRequest={setCancelTarget}
                      onPrintBill={(nextOrder) => printBill(nextOrder, settings)}
                      onPrintKot={(nextOrder) => printKOT(nextOrder, settings)}
                    />
                  ))
                ) : (
                  <EmptyColumn column={column.id} />
                )}
              </div>
            </section>
          ))}
        </div>
      )}

      {cancelledToday.length ? (
        <section className="admin-card p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[8px] font-bold uppercase tracking-[0.18em] text-brand-muted">
                Cancelled today
              </p>
              <p className="font-display mt-1 text-[20px] leading-none">
                {cancelledToday.length} · {formatCurrency(cancelledToday.reduce((sum, order) => sum + Number(order.total || 0), 0))}
              </p>
            </div>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 text-slate-500">
              <PackageCheck size={16} aria-hidden="true" />
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {cancelledToday.map((order) => (
              <button
                key={order.id}
                type="button"
                onClick={() => {
                  setPaymentOrder(null);
                  printBill(order, settings);
                }}
                className="rounded-full bg-slate-100 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.06em] text-slate-600 transition-colors hover:bg-slate-200"
                title={`${order.customerName} · ${minutesSince(order.createdAt)} min ago`}
              >
                {order.token}
              </button>
            ))}
          </div>
        </section>
      ) : null}

      <CompleteOrderModal
        open={Boolean(paymentOrder)}
        order={paymentOrder}
        onClose={() => setPaymentOrder(null)}
        onConfirm={completeOrder}
        loading={completing}
      />

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={cancelOrder}
        title={STRINGS.admin.cancelTitle}
        text={STRINGS.admin.cancelText}
        confirmLabel={STRINGS.admin.confirmCancel}
        loading={cancelling}
      />
    </div>
  );
}
