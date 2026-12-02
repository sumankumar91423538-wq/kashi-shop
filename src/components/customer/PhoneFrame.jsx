export default function PhoneFrame({ children, topRight = null }) {
  return (
    <div className="customer-stage relative flex min-h-[100dvh] items-center justify-center bg-[#171512] md:p-5">
      <div className="pointer-events-none absolute inset-0 hidden overflow-hidden md:block" aria-hidden="true">
        <div className="absolute left-1/2 top-1/2 h-[620px] w-[980px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-red/10 blur-[100px]" />
        <p className="stage-poster absolute -left-28 top-1/2 hidden -translate-y-1/2 rotate-180 text-brand-cream/[0.05] xl:block [writing-mode:vertical-rl]">
          KASHI
        </p>
        <p className="stage-poster absolute -right-20 top-1/2 hidden -translate-y-1/2 text-brand-cream/[0.045] xl:block [writing-mode:vertical-rl]">
          EAT LOUD
        </p>
        <span className="absolute left-[13%] top-[12%] font-display text-[11px] uppercase tracking-[0.32em] text-brand-cream/25">
          Chaat • Mithai • Chai
        </span>
        <span className="absolute bottom-[10%] right-[12%] font-display text-[11px] uppercase tracking-[0.3em] text-brand-cream/25">
          Fresh since 1984
        </span>
      </div>

      {topRight ? (
        <div className="fixed right-5 top-5 z-[60] hidden md:block xl:right-8 xl:top-8">{topRight}</div>
      ) : null}

      <div className="relative z-10 w-full md:w-[430px]">
        <div className="device-shell mx-auto w-full md:h-[min(900px,calc(100dvh-40px))]">
          <div className="phone-screen">{children}</div>
        </div>
        <p className="mt-4 hidden text-center text-[9px] font-bold uppercase tracking-[0.25em] text-brand-cream/30 md:block">
          A KASHI counter experience · tap to order
        </p>
      </div>
    </div>
  );
}
