import { useEffect } from 'react';
import { AnimatePresence, motion, useDragControls, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';

export default function BottomSheet({
  open,
  onClose,
  title,
  eyebrow,
  children,
  footer,
  maxHeight = '88%',
  className = '',
}) {
  const dragControls = useDragControls();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <div className={`absolute inset-0 z-[90] ${className}`}>
          <motion.button
            type="button"
            aria-label="Close sheet"
            tabIndex={-1}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 cursor-default bg-brand-black/50 backdrop-blur-[1.5px]"
          />
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-label={title || 'Bottom sheet'}
            initial={reduceMotion ? { opacity: 0 } : { y: '100%' }}
            animate={reduceMotion ? { opacity: 1 } : { y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { y: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 36 }}
            drag="y"
            dragListener={false}
            dragControls={dragControls}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.22 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 110 || info.velocity.y > 850) onClose?.();
            }}
            style={{ maxHeight }}
            className="absolute inset-x-0 bottom-0 flex flex-col overflow-hidden rounded-t-[32px] border border-black/10 border-b-0 bg-brand-cream shadow-frame"
          >
            <div
              onPointerDown={(event) => dragControls.start(event)}
              className="flex cursor-grab touch-none flex-col items-center pb-1 pt-3 active:cursor-grabbing"
              role="button"
              tabIndex={-1}
              aria-label="Drag to close"
            >
              <span className="h-1.5 w-11 rounded-full bg-brand-black/20" />
            </div>
            <header className="flex items-start justify-between gap-4 px-5 pb-3 pt-1">
              <div>
                {eyebrow ? (
                  <p className="mb-1 text-[9px] font-bold uppercase tracking-[0.2em] text-brand-red">
                    {eyebrow}
                  </p>
                ) : null}
                {title ? <h2 className="font-display text-[30px] leading-none">{title}</h2> : null}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-black/10 bg-white"
                aria-label="Close sheet"
              >
                <X size={19} strokeWidth={2} aria-hidden="true" />
              </button>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5">{children}</div>
            {footer ? (
              <div className="border-t border-black/10 bg-brand-cream px-5 pb-4 pt-3 safe-bottom">
                {footer}
              </div>
            ) : (
              <div className="safe-bottom" />
            )}
          </motion.section>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
