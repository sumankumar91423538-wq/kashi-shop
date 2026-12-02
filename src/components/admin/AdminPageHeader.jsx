export default function AdminPageHeader({ kicker, title, subtitle, actions, aside }) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {kicker ? (
          <p className="font-display text-[9px] uppercase tracking-[0.24em] text-brand-red">{kicker}</p>
        ) : null}
        <h1 className="font-display mt-1 text-[clamp(38px,5.5vw,58px)] leading-[0.84] tracking-[-0.02em] text-brand-black">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-2 max-w-[540px] text-[11px] font-medium leading-relaxed text-brand-muted">
            {subtitle}
          </p>
        ) : null}
      </div>
      {actions || aside ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {aside}
          {actions}
        </div>
      ) : null}
    </header>
  );
}
