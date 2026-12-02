import { useEffect, useId } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';

const WIDTHS = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

export default function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  size = 'md',
  dismissible = true,
  className = '',
  panelClassName = '',
}) {
  const headingId = useId();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && dismissible) onClose?.();
    };
    document.addEventListener('keydown', onKeyDown);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previous;
    };
  }, [open, onClose, dismissible]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <div className={`fixed inset-0 z-[120] flex items-center justify-center p-4 ${className}`}>
          <motion.button
            type="button"
            aria-label="Close dialog"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => dismissible && onClose?.()}
            className="absolute inset-0 cursor-default bg-brand-black/55 backdrop-blur-[2px]"
            tabIndex={-1}
          />
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-labelledby={headingId}
            initial={reduceMotion ? undefined : { opacity: 0, y: 18, scale: 0.975 }}
            animate={reduceMotion ? undefined : { opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: 12, scale: 0.985 }}
            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
            className={`relative flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-[28px] border border-black/10 bg-brand-cream shadow-frame ${WIDTHS[size] || WIDTHS.md} ${panelClassName}`}
          >
            <header className="flex items-start justify-between gap-4 border-b border-black/10 px-5 py-4 sm:px-6">
              <div className="min-w-0">
                {title ? (
                  <h2 id={headingId} className="font-display text-[26px] leading-none text-brand-black">
                    {title}
                  </h2>
                ) : null}
                {subtitle ? (
                  <p className="mt-1.5 text-[12px] leading-snug text-brand-muted">{subtitle}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-black/10 bg-white transition-colors hover:bg-brand-black hover:text-brand-cream"
                aria-label="Close dialog"
              >
                <X size={20} strokeWidth={2} aria-hidden="true" />
              </button>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">{children}</div>
            {footer ? (
              <footer className="border-t border-black/10 bg-brand-cream/90 px-5 py-4 sm:px-6">
                {footer}
              </footer>
            ) : null}
          </motion.section>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
