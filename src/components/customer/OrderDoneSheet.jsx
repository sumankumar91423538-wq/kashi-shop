import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, BellRing, RotateCcw } from 'lucide-react';
import DoodlePattern from '../ui/DoodlePattern';
import PillButton from '../ui/PillButton';
import TakeawayBox from './TakeawayBox';
import useOrderTracker from '../../hooks/useOrderTracker';
import { useSettings } from '../../hooks/useSettings';
import { formatCurrency } from '../../utils/format';
import { STRINGS } from '../../config/strings';

export default function OrderDoneSheet({ order: initialOrder, onTrack, onAnother }) {
  const reduceMotion = useReducedMotion();
  const { settings } = useSettings();
  const { order: trackedOrder } = useOrderTracker(initialOrder?.token);
  const order = trackedOrder || initialOrder;
  const status = order?.status || 'pending';
  const ready = status === 'ready';
  const completed = status === 'completed';
  const cancelled = status === 'cancelled';
  const tableNumber = String(
    order?.tableNumber || String(order?.tableNote || '').match(/table\s*(\d{1,3})/i)?.[1] || '',
  );

  const title = ready
    ? STRINGS.done.ready
    : completed
      ? STRINGS.done.completed
      : cancelled
        ? STRINGS.tracking.cancelled
        : STRINGS.done.placed;

  const kicker = ready
    ? STRINGS.done.readyKr
    : completed
      ? STRINGS.tracking.completedText
      : cancelled
        ? STRINGS.tracking.cancelledText
        : STRINGS.done.placedKr;

  return (
    <div className="relative flex h-full min-h-[680px] flex-col overflow-hidden bg-brand-red text-brand-cream">
      <DoodlePattern className="text-white opacity-[0.15]" />
      <div className="absolute inset-0 bg-gradient-to-b from-brand-red via-brand-red to-brand-redDark" />
      <div className="relative z-10 flex items-center justify-between gap-4 px-5 pb-2 pt-10 md:pt-12">
        <div>
          <p className="font-display text-[9px] uppercase tracking-[0.25em] text-brand-cream/60">
            {tableNumber ? `Table ${tableNumber}` : STRINGS.done.takeaway}
          </p>
          <p className="font-display mt-1 text-[32px] leading-none text-brand-cream">
            #{order?.token || 'ORD-000'}
          </p>
        </div>
        <span className="rounded-full border border-brand-cream/25 bg-white/5 px-3 py-1.5 font-display text-[9px] uppercase tracking-[0.13em] backdrop-blur-sm">
          {ready ? STRINGS.tracking.ready : STRINGS.tracking.live}
        </span>
      </div>

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-7 pb-6 pt-2 text-center">
        <AnimatePresence>
          {ready ? (
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              className="mb-5 inline-flex items-center gap-2 rounded-full bg-brand-cream px-4 py-2 text-brand-red shadow-card"
              role="status"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-red opacity-50" />
                <span className="relative h-2 w-2 rounded-full bg-brand-red" />
              </span>
              <span className="font-display text-[10px] uppercase tracking-[0.12em]">
                {STRINGS.done.readyBanner}
              </span>
              <BellRing size={13} aria-hidden="true" />
            </motion.div>
          ) : null}
        </AnimatePresence>

        <motion.h1
          initial={reduceMotion ? undefined : { opacity: 0, y: 15 }}
          animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          className="font-display max-w-[330px] text-balance text-[clamp(43px,13vw,58px)] leading-[0.87] text-brand-cream"
        >
          {title}
        </motion.h1>
        <p className="mt-3 max-w-[265px] text-[11px] font-medium leading-relaxed text-brand-cream/72">
          {kicker}
        </p>
        <motion.div
          initial={reduceMotion ? undefined : { opacity: 0, scale: 0.86, y: 16 }}
          animate={reduceMotion ? undefined : { opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 210, damping: 22, delay: 0.12 }}
          className="mt-1 w-[230px]"
        >
          <TakeawayBox shopName={settings.shopName} />
        </motion.div>
      </div>

      <motion.section
        initial={reduceMotion ? undefined : { y: 80 }}
        animate={reduceMotion ? undefined : { y: 0 }}
        transition={{ type: 'spring', stiffness: 310, damping: 32, delay: 0.12 }}
        className="relative z-20 rounded-t-[32px] bg-brand-cream px-5 pb-5 pt-3 text-brand-black shadow-[0_-16px_50px_rgba(17,17,17,0.2)] safe-bottom"
        aria-label="Order completion"
      >
        <span className="mx-auto block h-1.5 w-11 rounded-full bg-brand-black/15" />
        <div className="mt-4 flex items-end justify-between gap-4">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.17em] text-brand-muted">
              {STRINGS.done.total}
            </p>
            <p className="font-display mt-1 text-[30px] leading-none text-brand-red">
              {formatCurrency(order?.total || 0)}
            </p>
          </div>
          <p className="max-w-[140px] text-right text-[9px] font-medium leading-relaxed text-brand-muted">
            {ready ? STRINGS.tracking.readyText : STRINGS.done.subPlaced}
          </p>
        </div>
        <div className="mt-4 grid gap-2">
          <PillButton variant="black" trailingIcon={ArrowRight} onClick={onTrack}>
            {STRINGS.done.track}
          </PillButton>
          <button
            type="button"
            onClick={onAnother}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full text-[10px] font-bold uppercase tracking-[0.1em] text-brand-muted transition-colors hover:text-brand-red"
          >
            <RotateCcw size={13} aria-hidden="true" /> {STRINGS.done.another}
          </button>
        </div>
        <p className="mt-1 text-center text-[9px] text-brand-muted/80">
          {STRINGS.done.thanks}{' '}
          <span className="font-semibold text-brand-black">{settings.shopName}</span>
        </p>
      </motion.section>
    </div>
  );
}
