import { Heart, Star } from 'lucide-react';
import FoodImage from '../ui/FoodImage';
import RoundAddButton from '../ui/RoundAddButton';
import Badge from '../ui/Badge';
import { formatCurrency } from '../../utils/format';
import { STRINGS } from '../../config/strings';

export default function ProductRow({
  item,
  qty = 0,
  onAdd,
  onDecrease,
  favourite = false,
  onToggleFavourite,
  showFavourite = true,
}) {
  const unavailable = !item.available;
  return (
    <div
      className={`flex items-center gap-3 border-b border-black/[0.08] py-3.5 last:border-b-0 ${
        unavailable ? 'opacity-70' : ''
      }`}
    >
      <FoodImage
        src={item.image}
        alt={item.name}
        category={item.category}
        className={`h-[70px] w-[70px] shrink-0 rounded-[18px] ${unavailable ? 'grayscale' : ''}`}
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-1.5">
          <div className="min-w-0 flex-1">
            <h3 className="font-display line-clamp-1 text-[17px] leading-none text-brand-black">
              {item.name}
            </h3>
            <p className="mt-1 line-clamp-1 text-[10px] leading-snug text-brand-muted">
              {item.description}
            </p>
          </div>
          {showFavourite ? (
            <button
              type="button"
              onClick={() => onToggleFavourite?.(item.id)}
              className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition-colors ${
                favourite ? 'text-brand-red' : 'text-brand-muted hover:text-brand-red'
              }`}
              aria-label={favourite ? STRINGS.product.favouriteRemove : STRINGS.product.favouriteAdd}
            >
              <Heart size={15} fill={favourite ? 'currentColor' : 'none'} strokeWidth={2.1} aria-hidden="true" />
            </button>
          ) : null}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="font-display text-[17px] leading-none text-brand-red">
            {formatCurrency(item.price)}
          </span>
          <span className="inline-flex items-center gap-0.5 text-[9px] font-semibold text-brand-muted">
            <Star size={9} className="fill-brand-red text-brand-red" aria-hidden="true" />{' '}
            {Number(item.rating || 4.5).toFixed(1)}
          </span>
          {unavailable ? (
            <Badge tone="outline" className="border-black/20 text-brand-muted">
              {STRINGS.product.outOfStock}
            </Badge>
          ) : (
            <span className="rounded-full bg-brand-cream px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.08em] text-brand-muted">
              {item.prepTime}
            </span>
          )}
        </div>
      </div>
      <RoundAddButton
        qty={qty}
        onAdd={() => onAdd?.(item)}
        onDecrease={() => onDecrease?.(item)}
        disabled={unavailable}
        label={`${STRINGS.product.add}: ${item.name}`}
      />
    </div>
  );
}
