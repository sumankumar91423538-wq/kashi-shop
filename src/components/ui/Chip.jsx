export default function Chip({
  children,
  active = false,
  onClick,
  className = '',
  dark = false,
  disabled = false,
  ariaLabel,
  ...props
}) {
  const base =
    'pressable inline-flex min-h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-4 text-[11px] font-bold uppercase tracking-[0.11em] transition-colors';
  const idle = dark
    ? 'border-white/15 bg-white/10 text-white hover:bg-white/20'
    : 'border-black/10 bg-white/70 text-brand-black hover:border-brand-black hover:bg-white';
  const selected = dark
    ? 'border-brand-red bg-brand-red text-white shadow-red'
    : 'border-brand-black bg-brand-black text-brand-cream shadow-soft';
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={onClick ? active : undefined}
      aria-label={ariaLabel}
      className={`${base} ${active ? selected : idle} disabled:opacity-40 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
