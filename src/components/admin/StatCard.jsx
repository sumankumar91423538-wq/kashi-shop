const TONES = {
  red: 'bg-brand-red/10 text-brand-red',
  black: 'bg-brand-black text-brand-cream',
  cream: 'bg-brand-cream text-brand-red',
  green: 'bg-emerald-100 text-emerald-800',
  amber: 'bg-amber-100 text-amber-900',
  slate: 'bg-slate-100 text-slate-600',
};

export default function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'red',
  className = '',
}) {
  return (
    <div className={`admin-card p-4 ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-[8px] font-bold uppercase tracking-[0.18em] text-brand-muted">{label}</p>
        {Icon ? (
          <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${TONES[tone] || TONES.red}`}>
            <Icon size={15} strokeWidth={2.2} aria-hidden="true" />
          </span>
        ) : null}
      </div>
      <p className="font-display mt-2 text-[32px] leading-none text-brand-black">{value}</p>
      {hint ? <p className="mt-1.5 text-[9px] font-medium leading-snug text-brand-muted">{hint}</p> : null}
    </div>
  );
}
