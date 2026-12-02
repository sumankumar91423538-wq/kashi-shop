import { AlertTriangle, ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';
import BottomSheet from '../ui/BottomSheet';
import EmptyState from '../ui/EmptyState';
import FoodImage from '../ui/FoodImage';
import PillButton from '../ui/PillButton';
import QtyStepper from '../ui/QtyStepper';
import { useCartStore } from '../../store/useCartStore';
import { useMenu } from '../../hooks/useMenu';
import { useSettings } from '../../hooks/useSettings';
import { calculateTotals, formatCurrency } from '../../utils/format';
import { STRINGS } from '../../config/strings';

export default function CartDrawer({ open, onClose, onCheckout }) {
  const items = useCartStore((state) => state.items);
  const setQty = useCartStore((state) => state.setQty);
  const removeItem = useCartStore((state) => state.removeItem);
  const { menu, loading } = useMenu();
  const { settings } = useSettings();

  const lines = items.map((line) => {
    const current = menu.find((entry) => entry.id === line.id);
    const stale = !loading && (!current || !current.available);
    return {
      ...line,
      name: current?.name || line.name,
      price: Number(current?.price ?? line.price),
      category: current?.category,
      image: current?.image,
      available: !stale,
      stale,
    };
  });
  const unavailable = lines.filter((line) => line.stale);
  const totals = calculateTotals({ items: lines, taxPercent: settings.taxPercent });
  const count = lines.reduce((sum, line) => sum + line.qty, 0);

  const handleCheckout = () => {
    if (!lines.length || unavailable.length) return;
    onClose?.();
    onCheckout?.();
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      eyebrow={STRINGS.cart.kicker}
      title={STRINGS.cart.title}
      maxHeight="89%"
      footer={
        lines.length ? (
          <div>
            {unavailable.length ? (
              <div className="mb-3 flex items-start gap-2 rounded-2xl bg-amber-50 p-3 text-[10px] font-medium leading-snug text-amber-900">
                <AlertTriangle size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
                <span className="flex-1">
                  {STRINGS.cart.unavailableHint}
                  <button
                    type="button"
                    onClick={() => unavailable.forEach((line) => removeItem(line.id))}
                    className="ml-1 font-bold underline underline-offset-2"
                  >
                    {STRINGS.cart.remove}
                  </button>
                </span>
              </div>
            ) : null}
            <div className="mb-3 flex items-end justify-between">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.17em] text-brand-muted">
                  {STRINGS.cart.total}
                </p>
                <p className="font-display mt-1 text-[28px] leading-none text-brand-red">
                  {formatCurrency(totals.total)}
                </p>
              </div>
              <p className="text-[10px] font-medium text-brand-muted">
                {STRINGS.cart.subtotal} {formatCurrency(totals.subtotal)}
                {totals.tax ? ` · ${STRINGS.cart.tax} ${formatCurrency(totals.tax)}` : ''}
              </p>
            </div>
            <PillButton
              variant="black"
              onClick={handleCheckout}
              disabled={!lines.length || unavailable.length > 0}
              trailingIcon={ArrowRight}
            >
              {STRINGS.cart.checkout}
            </PillButton>
          </div>
        ) : null
      }
    >
      {!lines.length ? (
        <EmptyState
          icon={ShoppingBag}
          title={STRINGS.cart.emptyTitle}
          text={STRINGS.cart.emptyText}
          action={
            <PillButton variant="black" onClick={onClose}>
              {STRINGS.cart.browse}
            </PillButton>
          }
          compact
        />
      ) : (
        <div className="pb-4">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-muted">
              {count} {count === 1 ? STRINGS.common.item : STRINGS.common.items}
            </p>
            <button
              type="button"
              onClick={() => onClose?.()}
              className="text-[10px] font-bold uppercase tracking-[0.12em] text-brand-red underline underline-offset-4"
            >
              {STRINGS.cart.moreItems}
            </button>
          </div>
          {lines.map((line) => (
            <div
              key={line.id}
              className={`flex items-center gap-3 border-b border-black/[0.08] py-3.5 last:border-b-0 ${
                line.stale ? 'opacity-70' : ''
              }`}
            >
              <FoodImage
                src={line.image}
                alt={line.name}
                category={line.category}
                className="h-16 w-16 shrink-0 rounded-[16px]"
              />
              <div className="min-w-0 flex-1">
                <h3 className="font-display line-clamp-1 text-[16px] leading-none">{line.name}</h3>
                <p className="font-display mt-1.5 text-[16px] leading-none text-brand-red">
                  {formatCurrency(line.price)}
                </p>
                {line.stale ? (
                  <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.08em] text-amber-700">
                    {STRINGS.cart.unavailable}
                  </p>
                ) : null}
              </div>
              <div className="flex flex-col items-end gap-1.5">
                <QtyStepper
                  qty={line.qty}
                  onChange={(qty) => setQty(line.id, qty)}
                  max={99}
                  compact
                  label={`Quantity for ${line.name}`}
                />
                <button
                  type="button"
                  onClick={() => removeItem(line.id)}
                  className="inline-flex min-h-8 items-center gap-1 pr-1 text-[9px] font-bold uppercase tracking-[0.08em] text-brand-muted hover:text-brand-red"
                  aria-label={`${STRINGS.cart.remove}: ${line.name}`}
                >
                  <Trash2 size={11} aria-hidden="true" /> {STRINGS.cart.remove}
                </button>
              </div>
            </div>
          ))}
          <p className="mt-4 flex items-center gap-2 rounded-2xl bg-brand-black/[0.045] px-3 py-2.5 text-[10px] font-medium leading-snug text-brand-muted">
            <ShoppingBag size={14} className="shrink-0 text-brand-red" aria-hidden="true" />
            {STRINGS.cart.dishNote}
          </p>
        </div>
      )}
    </BottomSheet>
  );
}
