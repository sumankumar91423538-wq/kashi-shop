import { BellRing, Check, ChefHat, Clock3, PackageCheck } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { STRINGS } from '../../config/strings';

const STEPS = [
  { id: 'pending', label: STRINGS.tracking.pending, icon: Clock3 },
  { id: 'preparing', label: STRINGS.tracking.preparing, icon: ChefHat },
  { id: 'ready', label: STRINGS.tracking.ready, icon: BellRing },
  { id: 'completed', label: STRINGS.tracking.completed, icon: PackageCheck },
];

const MESSAGES = {
  pending: STRINGS.tracking.pendingText,
  preparing: STRINGS.tracking.preparingText,
  ready: STRINGS.tracking.readyText,
  completed: STRINGS.tracking.completedText,
  cancelled: STRINGS.tracking.cancelledText,
};

export default function StatusTracker({ status = 'pending' }) {
  const reduceMotion = useReducedMotion();
  const cancelled = status === 'cancelled';
  const currentIndex = Math.max(
    0,
    STEPS.findIndex((step) => step.id === status),
  );
  const progress = status === 'completed' ? 100 : (currentIndex / (STEPS.length - 1)) * 100;
  const statusTitle =
    status === 'cancelled'
      ? STRINGS.tracking.cancelled
      : STEPS[currentIndex]?.label || STRINGS.tracking.pending;

  return (
    <section className="rounded-[28px] border border-black/[0.06] bg-white p-5 shadow-soft">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[0.19em] text-brand-muted">
            {STRINGS.tracking.live}
          </p>
          <h2 className="font-display mt-1 text-[26px] leading-none">{statusTitle}</h2>
        </div>
        <span
          className={`mt-1 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.1em] ${
            cancelled
              ? 'bg-slate-100 text-slate-500'
              : status === 'ready'
                ? 'bg-emerald-100 text-emerald-900'
                : status === 'completed'
                  ? 'bg-brand-black text-brand-cream'
                  : 'bg-amber-100 text-amber-900'
          }`}
        >
          <span className="relative flex h-1.5 w-1.5">
            {!reduceMotion && status !== 'completed' && !cancelled ? (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-60" />
            ) : null}
            <span className="relative h-1.5 w-1.5 rounded-full bg-current" />
          </span>
          {STRINGS.tracking.updatedLive}
        </span>
      </div>

      <div className="relative mt-7">
        <div className="absolute left-[10%] right-[10%] top-[23px] h-[3px] overflow-hidden rounded-full bg-black/[0.07]">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: reduceMotion ? 0 : 0.65, ease: 'easeOut' }}
            className={`h-full rounded-full ${cancelled ? 'bg-slate-300' : 'bg-brand-red'}`}
          />
        </div>

        <ol className="relative grid grid-cols-4 gap-1">
          {STEPS.map((step, index) => {
            const StepIcon = step.icon;
            const reachedIndex = status === 'completed' ? STEPS.length : currentIndex;
            const complete = index < reachedIndex && !cancelled;
            const active = index === currentIndex && !cancelled;
            return (
              <li key={step.id} className="flex min-w-0 flex-col items-center text-center">
                <span
                  className={`relative z-10 grid h-12 w-12 place-items-center rounded-full border-[3px] transition-colors ${
                    cancelled
                      ? 'border-slate-200 bg-white text-slate-300'
                      : active
                        ? status === 'ready'
                          ? 'border-emerald-600 bg-emerald-600 text-white shadow-[0_0_0_5px_rgba(5,150,105,0.12)]'
                          : 'border-brand-red bg-brand-red text-brand-cream shadow-[0_0_0_5px_rgba(200,0,26,0.1)]'
                        : complete
                          ? 'border-brand-black bg-brand-black text-brand-cream'
                          : 'border-black/10 bg-white text-brand-muted'
                  } ${active && !reduceMotion ? 'animate-pulse-glow' : ''}`}
                  aria-current={active ? 'step' : undefined}
                >
                  {complete ? (
                    <Check size={17} strokeWidth={3} aria-hidden="true" />
                  ) : (
                    <StepIcon size={17} strokeWidth={2.1} aria-hidden="true" />
                  )}
                  {active && step.id === 'preparing' && !reduceMotion ? (
                    <span className="absolute inset-0 animate-ping rounded-full border border-brand-red/25" />
                  ) : null}
                </span>
                <p
                  className={`font-display mt-2 max-w-[75px] text-[9px] uppercase leading-[1.15] tracking-[0.03em] ${
                    active ? 'text-brand-black' : complete ? 'text-brand-black/70' : 'text-brand-muted/65'
                  }`}
                >
                  {step.label}
                </p>
              </li>
            );
          })}
        </ol>
      </div>

      <div
        className={`mt-6 rounded-2xl px-4 py-3 text-[11px] font-medium leading-relaxed ${
          cancelled
            ? 'bg-slate-100 text-slate-600'
            : status === 'ready'
              ? 'bg-emerald-50 text-emerald-900'
              : status === 'completed'
                ? 'bg-brand-black text-brand-cream'
                : 'bg-brand-cream text-brand-black'
        }`}
        role="status"
        aria-live="polite"
      >
        {MESSAGES[status] || MESSAGES.pending}
      </div>
    </section>
  );
}
