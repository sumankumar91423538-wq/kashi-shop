import { ReceiptText, Trash2 } from 'lucide-react';
import QtyStepper from '../ui/QtyStepper';
import { formatCurrency } from '../../utils/format';
import { STRINGS } from '../../config/strings';

const TIP_OPTIONS = [0, 10, 20, 50];

export default function OrderSummaryCard({
  lines = [],
  totals,
  tip = 0,
  onTipChange,
  onQtyChange,
  onRemove,
}) {
  return (
    <section
      className="rounded-[26px] bg-white p-4 text-brand-black shadow-card"
      aria-labelledby="order-summary-title"
    >
      <div className="flex items-center justify-between gap-3">
        <h2
          id="order-summary-title"
          className="font-display flex items-center gap-2 text-[15px] uppercase"
        >
          <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-black text-brand-cream">
            <ReceiptText size={15} strokeWidth={2.1} aria-hidden="true" />
          </span>
          {STRINGS.checkout.orderSummary}
        </h2>
        <span className="rounded-full bg-brand-cream px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.11em] text-brand-muted">
          {lines.length} {lines.length === 1 ? STRINGS.common.item : STRINGS.common.items}
        </span>
      </div>

      <div className="mt-2">
        {lines.map((line) => (
          <div key={line.id} className="border-b border-black/[0.07] py-3 last:border-b-0">
            <div className="flex items-start gap-2">
              <div className="min-w-0 flex-1">
                <p className="font-display line-clamp-1 text-[15px] uppercase leading-none">{line.name}</p>
                <p className="mt-1 text-[9px] font-medium text-brand-muted">
                  {formatCurrency(line.price)} each
                  {line.stale ? ` · ${STRINGS.cart.unavailable}` : ''}
                </p>
              </div>
              <p className="font-display shrink-0 text-[15px] leading-none text-brand-red">
                {formatCurrency(line.price * line.qty)}
              </p>
              <button
                type="button"
                onClick={() => onRemove?.(line.id)}
                className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-brand-muted transition-colors hover:bg-brand-red/10 hover:text-brand-red"
                aria-label={`${STRINGS.cart.remove}: ${line.name}`}
              >
                <Trash2 size={13} aria-hidden="true" />
              </button>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <p className="text-[8px] font-bold uppercase tracking-[0.1em] text-brand-muted/70">
                {line.category || STRINGS.common.item}
              </p>
              <QtyStepper
                qty={line.qty}
                onChange={(qty) => onQtyChange?.(line.id, qty)}
                compact
                max={99}
                label={`Quantity for ${line.name}`}
                className="scale-90 origin-right"
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-2xl bg-brand-cream/75 p-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="font-display text-[12px] uppercase leading-none">{STRINGS.checkout.addTip}</p>
            <p className="mt-1 text-[9px] font-medium text-brand-muted">{STRINGS.common.optional}</p>
          </div>
          <div className="flex items-center gap-1.5" role="group" aria-label={STRINGS.checkout.addTip}>
            {TIP_OPTIONS.map((amount) => (
              <button
                key={amount}
                type="button"
                onClick={() => onTipChange?.(amount)}
                className={`grid h-9 min-w-9 place-items-center rounded-full border px-2 text-[10px] font-bold transition-colors ${
                  Number(tip) === amount
                    ? 'border-brand-black bg-brand-black text-brand-cream'
                    : 'border-black/10 bg-white text-brand-black hover:border-brand-red'
                }`}
                aria-pressed={Number(tip) === amount}
                aria-label={amount ? `${amount} rupees tip` : STRINGS.checkout.noTip}
              >
                {amount ? `₹${amount}` : '—'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <dl className="mt-4 space-y-2 border-t border-dashed border-black/15 pt-4 text-[11px]">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-brand-muted">{STRINGS.checkout.amount}</dt>
          <dd className="font-semibold text-brand-black">{formatCurrency(totals.subtotal)}</dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-brand-muted">{STRINGS.checkout.tax}</dt>
          <dd className="font-semibold text-brand-black">{formatCurrency(totals.tax)}</dd>
        </div>
        {totals.tip ? (
          <div className="flex items-center justify-between gap-3">
            <dt className="text-brand-muted">{STRINGS.checkout.tip}</dt>
            <dd className="font-semibold text-brand-black">{formatCurrency(totals.tip)}</dd>
          </div>
        ) : null}
        <div className="flex items-end justify-between gap-3 border-t border-black/10 pt-2.5">
          <dt className="font-display text-[16px] uppercase leading-none">{STRINGS.checkout.total}</dt>
          <dd className="font-display text-[28px] leading-none text-brand-red">
            {formatCurrency(totals.total)}
          </dd>
        </div>
      </dl>
    </section>
  );
}
