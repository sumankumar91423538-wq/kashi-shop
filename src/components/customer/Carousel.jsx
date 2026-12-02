import { ArrowRight } from 'lucide-react';

export default function Carousel({
  title,
  subtitle,
  actionLabel,
  onAction,
  children,
  className = '',
  id,
}) {
  return (
    <section className={className} aria-labelledby={id}>
      <div className="mb-3 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <h2 id={id} className="font-display text-[25px] leading-none text-brand-black">
            {title}
          </h2>
          {subtitle ? (
            <p className="mt-1 line-clamp-1 text-[10px] font-medium text-brand-muted">{subtitle}</p>
          ) : null}
        </div>
        {onAction ? (
          <button
            type="button"
            onClick={onAction}
            className="font-display inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full bg-brand-black px-4 text-[10px] uppercase tracking-[0.08em] text-brand-cream transition-colors hover:bg-brand-red"
          >
            {actionLabel || 'See all'}
            <ArrowRight size={13} aria-hidden="true" />
          </button>
        ) : null}
      </div>
      <div className="snap-carousel no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5 pb-3">{children}</div>
    </section>
  );
}
