import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import DoodlePattern from '../ui/DoodlePattern';
import { useCartStore } from '../../store/useCartStore';
import { useSettings } from '../../hooks/useSettings';
import { useUIStore } from '../../store/useUIStore';
import { STRINGS } from '../../config/strings';

const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.06, delayChildren: 0.16 },
  },
};
const item = {
  hidden: { opacity: 0, y: 34 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 28 } },
};

export default function MenuOverlay({ open, onClose }) {
  const navigate = useNavigate();
  const { settings } = useSettings();
  const items = useCartStore((state) => state.items);
  const lastOrderToken = useCartStore((state) => state.lastOrderToken);
  const setCartOpen = useUIStore((state) => state.setCartOpen);
  const reduceMotion = useReducedMotion();
  const count = items.reduce((sum, itemX) => sum + itemX.qty, 0);

  const go = (to, action) => {
    onClose();
    if (action) action();
    window.setTimeout(() => navigate(to), 80);
  };

  const links = [
    { label: STRINGS.menu.home, to: '/' },
    { label: STRINGS.menu.explore, to: '/explore' },
    { label: STRINGS.menu.favorites, to: '/favorites' },
    {
      label: STRINGS.menu.cart,
      action: () => setCartOpen(true),
      suffix: count ? String(count) : '0',
    },
    { label: STRINGS.menu.checkout, to: '/checkout' },
    {
      label: STRINGS.menu.track,
      to: lastOrderToken ? `/track/${lastOrderToken}` : '/track/last',
    },
  ];

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
          className="on-red absolute inset-0 z-[100] overflow-hidden bg-brand-red text-brand-cream"
          aria-label="Full menu navigation"
        >
          <DoodlePattern className="text-white opacity-[0.2]" />
          <div className="absolute inset-0 bg-gradient-to-br from-brand-red via-brand-red/95 to-brand-redDark" />
          <div className="relative z-10 flex h-full flex-col overflow-y-auto px-6 pb-7 pt-11 sm:px-8">
            <header className="flex items-start justify-between gap-6">
              <div>
                <p className="font-display text-[10px] uppercase tracking-[0.28em] text-brand-cream/65">
                  {STRINGS.menu.home}
                </p>
                <p className="font-display mt-1 max-w-[240px] text-[24px] leading-none">
                  {settings.shopName}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={STRINGS.menu.closeLabel}
                className="relative grid h-12 w-12 shrink-0 place-items-center rounded-full border border-white/25 bg-white/5 transition-colors hover:bg-white/15"
              >
                <span className="absolute h-[1.5px] w-6 rotate-45 rounded-full bg-brand-cream" />
                <span className="absolute h-[1.5px] w-6 -rotate-45 rounded-full bg-brand-cream" />
              </button>
            </header>

            <motion.nav
              variants={container}
              initial={reduceMotion ? undefined : 'hidden'}
              animate={reduceMotion ? undefined : 'show'}
              className="mt-auto flex flex-col items-start gap-1 pb-10 pt-12"
              aria-label="Shop navigation"
            >
              {links.map((link) => (
                <motion.div variants={item} key={link.label} className="w-full border-b border-white/15">
                  <button
                    type="button"
                    onClick={() => {
                      if (link.action) go('/', link.action);
                      else go(link.to);
                    }}
                    className="group flex min-h-[58px] w-full items-center justify-between gap-4 py-1.5 text-left"
                  >
                    <span className="font-display text-[clamp(36px,11vw,47px)] uppercase text-brand-cream transition-transform duration-300 group-hover:translate-x-2">
                      {link.label}
                    </span>
                    <span className="flex items-center gap-2">
                      {link.suffix ? (
                        <span className="grid h-7 min-w-7 place-items-center rounded-full bg-brand-cream px-2 font-display text-[13px] text-brand-red">
                          {link.suffix}
                        </span>
                      ) : null}
                      <ArrowUpRight
                        size={21}
                        className="text-brand-cream/55 transition-all group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-brand-cream"
                        aria-hidden="true"
                      />
                    </span>
                  </button>
                </motion.div>
              ))}
            </motion.nav>

            <motion.div
              variants={item}
              initial={reduceMotion ? undefined : 'hidden'}
              animate={reduceMotion ? undefined : 'show'}
              className="mt-auto border-t border-white/20 pt-5"
            >
              <p className="max-w-[220px] text-[11px] leading-relaxed text-brand-cream/60">
                Freshly made street food. Loud flavour, zero shortcuts.
              </p>
              <p className="mt-3 text-[10px] font-medium tracking-wide text-brand-cream/45">
                Made with <span className="text-brand-cream/70" aria-hidden="true">❤</span> by Prince
              </p>
            </motion.div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
