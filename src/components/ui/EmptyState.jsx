import { motion } from 'framer-motion';

export default function EmptyState({
  icon: Icon,
  emoji = '🥟',
  title,
  text,
  action,
  compact = false,
  className = '',
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex flex-col items-center justify-center rounded-[28px] border border-dashed border-black/15 bg-white/55 px-6 text-center ${
        compact ? 'py-8' : 'py-12'
      } ${className}`}
    >
      <div className="relative mb-4 grid h-16 w-16 place-items-center rounded-full bg-brand-cream">
        {Icon ? <Icon size={26} strokeWidth={1.8} aria-hidden="true" /> : <span className="text-3xl">{emoji}</span>}
        <span className="absolute -right-1 -top-1 grid h-6 w-6 -rotate-12 place-items-center rounded-full bg-brand-red text-[10px] text-white">
          ✦
        </span>
      </div>
      <h3 className="font-display max-w-[250px] text-[23px] leading-none">{title}</h3>
      {text ? (
        <p className="mt-2 max-w-[280px] text-[12px] leading-relaxed text-brand-muted">{text}</p>
      ) : null}
      {action ? <div className="mt-5 w-full max-w-[220px]">{action}</div> : null}
    </motion.div>
  );
}
