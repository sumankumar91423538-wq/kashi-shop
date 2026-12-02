import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ShoppingBag } from 'lucide-react';
import { useCartStore } from '../../store/useCartStore';
import { formatCurrency } from '../../utils/format';
import { STRINGS } from '../../config/strings';

export default function CartBar({ onOpen }) {
  const items = useCartStore((state) => state.items);
  const count = items.reduce((sum, item) => sum + item.qty, 0);
  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <AnimatePresence>
      {count > 0 ? (
        <motion.button
          type="button"
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 360, damping: 32 }}
          onClick={onOpen}
          className="absolute inset-x-3 bottom-3 z-40 flex min-h-[66px] items-center gap-3 rounded-[22px] border-2 border-brand-black bg-brand-cream px-3 text-left shadow-frame"
          aria-label={`${STRINGS.common.viewCart}, ${count} items, ${formatCurrency(total)}`}
        >
          <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-red text-brand-cream">
            <ShoppingBag size={19} strokeWidth={2.2} aria-hidden="true" />
            <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full border border-brand-black bg-brand-black px-1 font-display text-[10px] text-brand-cream">
              {count}
            </span>
          </span>
          <span className="min-w-0 flex-1">
            <span className="font-display block text-[13px] uppercase leading-none tracking-[0.02em]">
              {STRINGS.common.viewCart}
            </span>
            <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.12em] text-brand-muted">
              {count} {count === 1 ? STRINGS.common.item : STRINGS.common.items}
            </span>
          </span>
          <span className="font-display text-[22px] leading-none text-brand-red">
            {formatCurrency(total)}
          </span>
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-black text-brand-cream">
            <ArrowUpRight size={18} strokeWidth={2.4} aria-hidden="true" />
          </span>
        </motion.button>
      ) : null}
    </AnimatePresence>
  );
}
