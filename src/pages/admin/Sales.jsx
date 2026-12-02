import { useMemo } from 'react';
import {
  ArrowUpRight,
  Banknote,
  Download,
  IndianRupee,
  ReceiptText,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import StatCard from '../../components/admin/StatCard';
import { useAdminData } from '../../context/AdminDataContext';
import { dailySeries, paymentSplitToday, summariseToday, topSellingToday } from '../../utils/analytics';
import { exportOrdersCsv } from '../../utils/csv';
import { formatCurrency, formatDateIST } from '../../utils/format';
import { STRINGS } from '../../config/strings';

const SPLIT_COLORS = ['bg-brand-red', 'bg-brand-black', 'bg-amber-400', 'bg-emerald-600'];

export default function Sales() {
  const { orders = [] } = useAdminData();
  const today = summariseToday(orders);
  const series = useMemo(() => dailySeries(orders), [orders]);
  const topItems = useMemo(() => topSellingToday(orders, 5), [orders]);
  const split = useMemo(() => paymentSplitToday(orders), [orders]);
  const maxRevenue = Math.max(1, ...series.map((day) => day.revenue));
  const splitTotal = split.reduce((sum, entry) => sum + entry.amount, 0);
  const topMax = Math.max(1, ...topItems.map((item) => item.qty));

  return (
    <div className="space-y-5">
      <AdminPageHeader
        kicker={STRINGS.admin.salesKicker}
        title={STRINGS.admin.sales}
        subtitle={STRINGS.sales.subtitle}
        aside={
          <span className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-white px-3 text-[9px] font-bold uppercase tracking-[0.08em] shadow-soft">
            <TrendingUp size={12} aria-hidden="true" />
            {formatDateIST(new Date(), { year: undefined, weekday: 'short' })}
          </span>
        }
        actions={
          <button
            type="button"
            onClick={() => exportOrdersCsv(orders)}
            className="font-display inline-flex min-h-11 items-center gap-2 rounded-full bg-brand-black px-4 text-[10px] uppercase tracking-[0.08em] text-brand-cream transition-colors hover:bg-brand-red"
          >
            <Download size={14} aria-hidden="true" /> {STRINGS.sales.export}
          </button>
        }
      />

      <div className="grid grid-cols-2 gap-2.5 xl:grid-cols-4">
        <StatCard
          label={STRINGS.sales.todayOrders}
          value={today.orders}
          hint={`${today.pending} still live`}
          icon={ReceiptText}
          tone="red"
        />
        <StatCard
          label={STRINGS.sales.revenue}
          value={formatCurrency(today.revenue)}
          hint={`${today.paidCount} paid ${today.paidCount === 1 ? 'bill' : 'bills'}`}
          icon={IndianRupee}
          tone="black"
        />
        <StatCard
          label={STRINGS.sales.avgOrder}
          value={formatCurrency(today.average)}
          hint="Across paid tickets"
          icon={Banknote}
          tone="green"
        />
        <StatCard
          label={STRINGS.sales.cancelled}
          value={today.cancelled}
          hint="Today’s cancelled tickets"
          icon={XCircle}
          tone="slate"
        />
      </div>

      <section className="admin-card p-4 sm:p-5" aria-labelledby="sales-last7">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[8px] font-bold uppercase tracking-[0.18em] text-brand-muted">
              {STRINGS.sales.date}
            </p>
            <h2 id="sales-last7" className="font-display mt-1 text-[26px] leading-none">
              {STRINGS.sales.last7}
            </h2>
          </div>
          <div className="flex items-center gap-3 text-[8px] font-bold uppercase tracking-[0.1em] text-brand-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-brand-red" /> Revenue
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-black/20" /> Earlier
            </span>
          </div>
        </div>

        <div className="mt-5 flex h-[190px] items-end gap-2 sm:gap-4">
          {series.map((day) => {
            const height = day.revenue
              ? Math.max(6, Math.round((day.revenue / maxRevenue) * 100))
              : 3;
            return (
              <div key={day.key} className="flex h-full min-w-0 flex-1 flex-col justify-end">
                <p className="mb-1 text-center text-[8px] font-bold tabular-nums text-brand-muted">
                  {day.revenue ? formatCurrency(day.revenue) : '—'}
                </p>
                <div className="relative flex flex-1 items-end">
                  <div
                    className={`w-full rounded-t-[8px] transition-all duration-500 ${
                      day.isToday ? 'bg-brand-red' : 'bg-brand-black/15'
                    }`}
                    style={{ height: `${height}%` }}
                    title={`${day.label}: ${formatCurrency(day.revenue)} · ${day.orders} orders`}
                  />
                </div>
                <div className="mt-2 border-t border-black/10 pt-1.5 text-center">
                  <p
                    className={`font-display text-[9px] uppercase leading-none ${
                      day.isToday ? 'text-brand-red' : 'text-brand-black'
                    }`}
                  >
                    {day.isToday ? STRINGS.sales.todayRow : day.label.split(',')[0]}
                  </p>
                  <p className="mt-1 text-[7.5px] font-semibold text-brand-muted">
                    {day.orders} {STRINGS.sales.orders.toLowerCase()}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="admin-card p-4 sm:p-5" aria-labelledby="top-items">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[8px] font-bold uppercase tracking-[0.18em] text-brand-muted">
                {STRINGS.sales.dish}
              </p>
              <h2 id="top-items" className="font-display mt-1 text-[26px] leading-none">
                {STRINGS.sales.topItems}
              </h2>
            </div>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-cream text-brand-red">
              <ArrowUpRight size={17} aria-hidden="true" />
            </span>
          </div>
          {!topItems.length ? (
            <div className="grid min-h-[190px] place-items-center rounded-2xl border border-dashed border-black/15 bg-brand-cream/30 text-center">
              <p className="font-display px-4 text-[13px] uppercase text-brand-muted">
                {STRINGS.sales.noSales}
              </p>
            </div>
          ) : (
            <ol className="mt-3 space-y-2.5">
              {topItems.map((item, index) => (
                <li key={item.name} className="flex items-center gap-2.5">
                  <span className="font-display grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-black text-[11px] text-brand-cream">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="truncate text-[11px] font-bold text-brand-black">{item.name}</p>
                      <p className="shrink-0 text-[9px] font-semibold text-brand-muted">
                        {item.qty} sold
                      </p>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-black/[0.06]">
                      <div
                        className="h-full rounded-full bg-brand-red"
                        style={{ width: `${Math.max(5, (item.qty / topMax) * 100)}%` }}
                      />
                    </div>
                  </div>
                  <p className="font-display shrink-0 text-[12px] text-brand-black">
                    {formatCurrency(item.revenue)}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="admin-card p-4 sm:p-5" aria-labelledby="payment-split">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[8px] font-bold uppercase tracking-[0.18em] text-brand-muted">
                {STRINGS.sales.paymentMode}
              </p>
              <h2 id="payment-split" className="font-display mt-1 text-[26px] leading-none">
                {STRINGS.sales.paymentSplit}
              </h2>
            </div>
            <p className="font-display text-[20px] text-brand-red">{formatCurrency(splitTotal)}</p>
          </div>

          {!split.length ? (
            <div className="grid min-h-[190px] place-items-center rounded-2xl border border-dashed border-black/15 bg-brand-cream/30 text-center">
              <p className="font-display px-4 text-[13px] uppercase text-brand-muted">
                {STRINGS.sales.notEnough}
              </p>
            </div>
          ) : (
            <>
              <div className="mt-5 flex h-4 overflow-hidden rounded-full bg-black/[0.06]">
                {split.map((entry, index) => (
                  <div
                    key={entry.label}
                    className={`h-full ${SPLIT_COLORS[index % SPLIT_COLORS.length]}`}
                    style={{ width: `${(entry.amount / Math.max(1, splitTotal)) * 100}%` }}
                    title={`${entry.label}: ${formatCurrency(entry.amount)}`}
                  />
                ))}
              </div>
              <ul className="mt-4 space-y-2.5">
                {split.map((entry, index) => (
                  <li key={entry.label} className="flex items-center gap-2.5">
                    <span
                      className={`h-2.5 w-2.5 shrink-0 rounded-full ${SPLIT_COLORS[index % SPLIT_COLORS.length]}`}
                    />
                    <p className="min-w-0 flex-1 text-[11px] font-bold text-brand-black">{entry.label}</p>
                    <p className="text-[9px] font-semibold text-brand-muted">
                      {Math.round((entry.amount / Math.max(1, splitTotal)) * 100)}%
                    </p>
                    <p className="font-display w-[70px] text-right text-[13px] text-brand-black">
                      {formatCurrency(entry.amount)}
                    </p>
                  </li>
                ))}
              </ul>
              <p className="mt-5 rounded-xl bg-brand-cream/60 px-3 py-2 text-[9px] font-medium leading-relaxed text-brand-muted">
                Revenue counts paid or completed tickets. Live kitchen orders are collected when the
                counter closes them.
              </p>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
