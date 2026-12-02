import { motion, useReducedMotion } from 'framer-motion';
import DoodlePattern from '../ui/DoodlePattern';
import { STRINGS } from '../../config/strings';

export default function SplashScreen({ shopName = 'KASHI', tagline = '', onSkip }) {
  const reduceMotion = useReducedMotion();
  const name = String(shopName || 'KASHI');
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.4 } }}
      className="on-red absolute inset-0 z-[150] flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-brand-red"
      onClick={onSkip}
      role="button"
      tabIndex={0}
      aria-label="Enter the shop"
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') onSkip?.();
      }}
    >
      <DoodlePattern className="text-white/70 opacity-90" withGradient />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(200,0,26,0.15)_0%,rgba(200,0,26,0.64)_58%,rgba(158,0,20,0.82)_100%)]" />
      <motion.div
        initial={reduceMotion ? undefined : { scale: 0.55, rotate: -8, opacity: 0 }}
        animate={reduceMotion ? undefined : { scale: 1, rotate: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 17, delay: 0.12 }}
        className="relative z-10 mx-8 flex min-h-[200px] w-[min(76vw,260px)] flex-col items-center justify-center rounded-[46%_54%_44%_56%/54%_42%_58%_46%] border border-white/25 bg-brand-red px-6 py-10 text-center shadow-[0_25px_70px_-15px_rgba(0,0,0,0.55)]"
      >
        <span className="absolute -left-3 top-6 font-display text-2xl text-brand-cream/80">✦</span>
        <span className="absolute -right-1 bottom-8 font-display text-lg text-brand-cream/70">✦</span>
        <p className="font-display text-[9px] uppercase tracking-[0.34em] text-brand-cream/75">Est. 1984</p>
        <h1
          className="font-display mt-2 text-balance text-brand-cream"
          style={{
            fontSize: name.length > 12 ? 'clamp(30px, 9vw, 42px)' : 'clamp(48px, 16vw, 72px)',
            lineHeight: 0.85,
          }}
        >
          {name}
        </h1>
        <div className="my-3 h-px w-10 bg-brand-cream/35" />
        <p className="font-display max-w-[180px] text-[10px] uppercase leading-relaxed tracking-[0.18em] text-brand-cream/80">
          {tagline || STRINGS.splash.kicker}
        </p>
      </motion.div>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: [0.35, 0.9, 0.35] }}
        transition={{ repeat: Infinity, duration: 2.4 }}
        className="font-display absolute bottom-10 z-10 text-[10px] uppercase tracking-[0.32em] text-brand-cream/80"
      >
        {STRINGS.splash.enter}
      </motion.p>
    </motion.div>
  );
}
