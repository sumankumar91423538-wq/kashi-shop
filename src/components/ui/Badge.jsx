import { STATUS_TONES } from '../../config/theme';

const EXTRA_TONES = {
  neutral: 'bg-black/[0.06] text-brand-black',
  cream: 'bg-brand-cream text-brand-black',
  red: 'bg-brand-red text-brand-cream',
  veg: 'bg-emerald-50 text-emerald-800',
  nonveg: 'bg-red-50 text-red-800',
  outline: 'border border-black/15 bg-transparent text-brand-black',
};

export default function Badge({
  children,
  tone = 'neutral',
  dot = false,
  pulse = false,
  className = '',
}) {
  const statusTone = STATUS_TONES[tone];
  const classes = statusTone?.pill || EXTRA_TONES[tone] || EXTRA_TONES.neutral;
  const dotClass = statusTone?.dot || 'bg-current';
  const label = children || statusTone?.label;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] font-bold uppercase leading-none tracking-[0.11em] ${classes} ${className}`}
    >
      {dot ? (
        <span className="relative flex h-1.5 w-1.5">
          {pulse ? (
            <span
              className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${dotClass}`}
            />
          ) : null}
          <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${dotClass}`} />
        </span>
      ) : null}
      {label}
    </span>
  );
}
