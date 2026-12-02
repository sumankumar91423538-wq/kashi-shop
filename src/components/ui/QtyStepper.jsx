import { Minus, Plus } from 'lucide-react';

export default function QtyStepper({
  qty = 1,
  onChange,
  min = 1,
  max = 99,
  compact = false,
  tone = 'light',
  className = '',
  label = 'Quantity',
}) {
  const decrease = () => onChange?.(Math.max(min, Number(qty) - 1));
  const increase = () => onChange?.(Math.min(max, Number(qty) + 1));
  const toneClass =
    tone === 'dark'
      ? 'border-white/20 bg-white/10 text-white'
      : 'border-black/10 bg-white text-brand-black';
  return (
    <div
      className={`inline-flex h-11 items-center rounded-full border ${toneClass} ${className}`}
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        onClick={decrease}
        className={`grid h-11 w-11 place-items-center rounded-full transition-colors ${
          tone === 'dark' ? 'hover:bg-white/15' : 'hover:bg-brand-cream'
        } disabled:opacity-30`}
        aria-label="Decrease quantity"
        disabled={Number(qty) <= min}
      >
        <Minus size={14} strokeWidth={2.8} aria-hidden="true" />
      </button>
      <span
        className={`font-display text-center tabular-nums ${compact ? 'w-6 text-sm' : 'w-8 text-base'}`}
        aria-live="polite"
        aria-label={`${qty}`}
      >
        {qty}
      </span>
      <button
        type="button"
        onClick={increase}
        className={`grid h-11 w-11 place-items-center rounded-full transition-colors ${
          tone === 'dark' ? 'hover:bg-white/15' : 'hover:bg-brand-cream'
        } disabled:opacity-30`}
        aria-label="Increase quantity"
        disabled={Number(qty) >= max}
      >
        <Plus size={14} strokeWidth={2.8} aria-hidden="true" />
      </button>
    </div>
  );
}
