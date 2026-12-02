import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus } from 'lucide-react';

const spring = { type: 'spring', stiffness: 520, damping: 30 };

export default function RoundAddButton({
  qty = 0,
  onAdd,
  onDecrease,
  disabled = false,
  label = 'Add item',
  decreaseLabel = 'Remove one',
  className = '',
}) {
  return (
    <div className={`shrink-0 ${className}`}>
      <AnimatePresence initial={false} mode="popLayout">
        {qty > 0 ? (
          <motion.div
            key="stepper"
            initial={{ scale: 0.76, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.76, opacity: 0 }}
            transition={spring}
            className="flex h-11 items-center rounded-full bg-brand-red p-0 text-brand-cream shadow-red"
          >
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onDecrease?.();
              }}
              className="grid h-11 w-11 place-items-center rounded-full transition-colors hover:bg-brand-redDark focus-visible:outline-brand-cream"
              aria-label={decreaseLabel}
            >
              <Minus size={15} strokeWidth={3} aria-hidden="true" />
            </button>
            <motion.span
              key={qty}
              initial={{ scale: 0.7, opacity: 0.4 }}
              animate={{ scale: 1, opacity: 1 }}
              className="font-display w-5 text-center text-[15px] tabular-nums"
              aria-live="polite"
              aria-label={`${qty} in cart`}
            >
              {qty}
            </motion.span>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onAdd?.();
              }}
              disabled={disabled}
              className="grid h-11 w-11 place-items-center rounded-full transition-colors hover:bg-brand-redDark disabled:opacity-40 focus-visible:outline-brand-cream"
              aria-label={label}
            >
              <Plus size={15} strokeWidth={3} aria-hidden="true" />
            </button>
          </motion.div>
        ) : (
          <motion.button
            key="add"
            type="button"
            initial={{ scale: 0.76, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.76, opacity: 0 }}
            whileTap={disabled ? undefined : { scale: 0.86 }}
            transition={spring}
            disabled={disabled}
            onClick={(event) => {
              event.stopPropagation();
              onAdd?.();
            }}
            className="grid h-11 w-11 place-items-center rounded-full bg-brand-red text-brand-cream shadow-red transition-colors hover:bg-brand-redDark disabled:bg-black/20 disabled:text-black/40 disabled:shadow-none"
            aria-label={label}
          >
            <Plus size={19} strokeWidth={3} aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
