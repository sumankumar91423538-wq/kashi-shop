import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

const VARIANTS = {
  black: 'bg-brand-black text-brand-cream border-2 border-brand-black hover:bg-brand-red hover:border-brand-red',
  red: 'bg-brand-red text-brand-cream border-2 border-brand-red hover:bg-brand-redDark hover:border-brand-redDark',
  cream: 'bg-brand-cream text-brand-black border-2 border-brand-black hover:bg-white',
  outline:
    'bg-transparent text-brand-black border-2 border-brand-black hover:bg-brand-black hover:text-brand-cream',
  ghost: 'bg-black/[0.06] text-brand-black border-2 border-transparent hover:bg-black/[0.1]',
  white: 'bg-white text-brand-black border-2 border-black/10 hover:border-brand-black',
};

const SIZES = {
  sm: 'h-11 px-4 text-[13px] gap-2',
  md: 'h-14 px-6 text-[16px] gap-2.5',
  lg: 'h-16 px-7 text-[18px] gap-3',
};

export default function PillButton({
  children,
  variant = 'black',
  size = 'md',
  fullWidth = true,
  loading = false,
  disabled = false,
  icon: Icon,
  trailingIcon: TrailingIcon,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <motion.button
      type={type}
      whileTap={disabled || loading ? undefined : { scale: 0.97 }}
      disabled={disabled || loading}
      className={`font-display inline-flex items-center justify-center rounded-full uppercase tracking-[0.025em] transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-45 ${VARIANTS[variant] || VARIANTS.black} ${SIZES[size] || SIZES.md} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {loading ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : null}
      {!loading && Icon ? <Icon size={18} strokeWidth={2.3} aria-hidden="true" /> : null}
      <span>{children}</span>
      {!loading && TrailingIcon ? (
        <TrailingIcon size={18} strokeWidth={2.3} aria-hidden="true" />
      ) : null}
    </motion.button>
  );
}
