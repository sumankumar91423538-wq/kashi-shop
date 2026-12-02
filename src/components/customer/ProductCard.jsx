import { motion } from 'framer-motion';
import { Clock3, Heart, Star } from 'lucide-react';
import FoodImage from '../ui/FoodImage';
import RoundAddButton from '../ui/RoundAddButton';
import Badge from '../ui/Badge';
import { formatCurrency } from '../../utils/format';
import { STRINGS } from '../../config/strings';

export default function ProductCard({
  item,
  qty = 0,
  onAdd,
  onDecrease,
  favourite = false,
  onToggleFavourite,
  className = '',
  compact = false,
}) {
  const unavailable = !item.available;
  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
      className={`group relative flex w-[196px] shrink-0 snap-start flex-col rounded-[22px] border border-black/[0.055] bg-white p-2.5 shadow-soft ${className} ${
        unavailable ? 'opacity-90' : ''
      }`}
      aria-label={item.name}
    >
      <div className="relative">
        <FoodImage
          src={item.image}
          alt={item.name}
          category={item.category}
          className={`w-full rounded-[17px] ${compact ? 'h-32' : 'h-36'} ${unavailable ? 'grayscale' : ''}`}
        />
        <div className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-white/95 px-2 py-1 shadow-sm">
          <span
            className={`grid h-2.5 w-2.5 place-items-center rounded-[2px] border ${
              item.veg ? 'border-emerald-700' : 'border-red-700'
            }`}
            aria-label={item.veg ? STRINGS.product.veg : STRINGS.product.nonVeg}
          >
            <span className={`h-1 w-1 rounded-full ${item.veg ? 'bg-emerald-700' : 'bg-red-700'}`} />
          </span>
          <span className="text-[8px] font-bold uppercase tracking-wide text-brand-black">
            {item.veg ? STRINGS.product.veg : STRINGS.product.nonVeg}
          </span>
        </div>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onToggleFavourite?.(item.id);
          }}
          className={`absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-full shadow-sm transition-colors ${
            favourite ? 'bg-brand-red text-white' : 'bg-white/95 text-brand-black hover:text-brand-red'
          }`}
          aria-label={
            favourite ? STRINGS.product.favouriteRemove : STRINGS.product.favouriteAdd
          }
        >
          <Heart size={15} fill={favourite ? 'currentColor' : 'none'} strokeWidth={2.2} aria-hidden="true" />
        </button>
        <div className="absolute -bottom-3 right-2">
          <RoundAddButton
            qty={qty}
            onAdd={() => onAdd?.(item)}
            onDecrease={() => onDecrease?.(item)}
            disabled={unavailable}
            label={`${STRINGS.product.add}: ${item.name}`}
          />
        </div>
        {unavailable ? (
          <div className="absolute inset-0 grid place-items-center rounded-[17px] bg-brand-black/40">
            <Badge tone="cream" className="px-3 py-1.5 text-[9px]">
              {STRINGS.product.outOfStock}
            </Badge>
          </div>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col px-1 pb-1 pt-5">
        <h3 className="font-display line-clamp-1 text-[18px] leading-none tracking-tight text-brand-black">
          {item.name}
        </h3>
        <p className="mt-1.5 line-clamp-2 min-h-[30px] text-[10.5px] leading-[1.4] text-brand-muted">
          {item.description || STRINGS.cart.dishNote}
        </p>
        <div className="mt-2 flex items-center gap-2.5 text-[9px] font-semibold text-brand-muted">
          <span className="inline-flex items-center gap-1">
            <Star size={10} className="fill-brand-red text-brand-red" aria-hidden="true" />
            {Number(item.rating || 4.5).toFixed(1)}
          </span>
          <span className="h-2.5 w-px bg-black/15" />
          <span className="inline-flex items-center gap-1">
            <Clock3 size={10} aria-hidden="true" />
            {item.prepTime || '10-15 min'}
          </span>
        </div>
        <div className="mt-auto flex items-end justify-between pt-3">
          <p className="font-display text-[20px] leading-none text-brand-red">
            {formatCurrency(item.price)}
          </p>
          <span className="text-[8px] font-bold uppercase tracking-[0.15em] text-brand-muted/75">
            {item.category}
          </span>
        </div>
      </div>
    </motion.article>
  );
}
