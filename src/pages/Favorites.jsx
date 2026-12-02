import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Heart, Menu } from 'lucide-react';
import ProductRow from '../components/customer/ProductRow';
import EmptyState from '../components/ui/EmptyState';
import PillButton from '../components/ui/PillButton';
import Skeleton from '../components/ui/Skeleton';
import { useMenu } from '../hooks/useMenu';
import { useCartStore } from '../store/useCartStore';
import { useFavStore } from '../store/useFavStore';
import { useUIStore } from '../store/useUIStore';
import { STRINGS } from '../config/strings';

export default function Favorites() {
  const navigate = useNavigate();
  const { menu, loading } = useMenu();
  const items = useCartStore((state) => state.items);
  const addItem = useCartStore((state) => state.addItem);
  const bumpQty = useCartStore((state) => state.bumpQty);
  const ids = useFavStore((state) => state.ids);
  const toggle = useFavStore((state) => state.toggle);
  const setMenuOpen = useUIStore((state) => state.setMenuOpen);

  const favourites = useMemo(
    () => menu.filter((item) => ids.includes(item.id)),
    [ids, menu],
  );
  const qtyFor = (id) => items.find((entry) => entry.id === id)?.qty || 0;

  return (
    <div className="min-h-full bg-brand-cream pb-28">
      <header className="px-5 pb-4 pt-9 md:pt-11">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="grid h-11 w-11 place-items-center rounded-full border border-black/10 bg-white/70"
            aria-label={STRINGS.menu.openLabel}
          >
            <Menu size={21} strokeWidth={2.1} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => navigate('/explore')}
            className="grid h-11 w-11 place-items-center rounded-full bg-brand-black text-brand-cream"
            aria-label={STRINGS.favourites.browse}
          >
            <ArrowRight size={20} strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>
        <div className="mt-6 flex items-end justify-between gap-4">
          <div>
            <p className="font-display text-[9px] uppercase tracking-[0.22em] text-brand-red">
              {STRINGS.favourites.count}
            </p>
            <h1 className="font-display mt-1 text-[48px] leading-[0.86]">{STRINGS.favourites.title}</h1>
          </div>
          <div className="relative grid h-16 w-16 shrink-0 place-items-center rounded-full border border-black/10 bg-white">
            <Heart size={25} strokeWidth={1.6} className="text-brand-red" aria-hidden="true" />
            <span className="absolute -right-1 -top-1 grid h-6 min-w-6 place-items-center rounded-full bg-brand-red px-1 font-display text-[11px] text-white">
              {favourites.length}
            </span>
          </div>
        </div>
        <p className="mt-2 max-w-[260px] text-[11px] leading-relaxed text-brand-muted">
          {STRINGS.home.recommendedSub}
        </p>
      </header>

      <main className="px-5">
        {loading ? (
          <div className="rounded-[24px] bg-white px-4 py-1">
            {[0, 1, 2].map((index) => (
              <div key={index} className="flex items-center gap-3 border-b border-black/5 py-4 last:border-b-0">
                <Skeleton className="h-16 w-16" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="mt-2 h-3 w-4/5" />
                </div>
                <Skeleton className="h-11 w-11" rounded="rounded-full" />
              </div>
            ))}
          </div>
        ) : !favourites.length ? (
          <EmptyState
            icon={Heart}
            title={STRINGS.favourites.emptyTitle}
            text={STRINGS.favourites.emptyText}
            action={
              <PillButton variant="black" onClick={() => navigate('/explore')}>
                {STRINGS.favourites.browse}
              </PillButton>
            }
          />
        ) : (
          <>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-px flex-1 bg-black/10" />
              <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-brand-muted">
                {favourites.length} {STRINGS.favourites.count}
              </p>
              <span className="h-px flex-1 bg-black/10" />
            </div>
            <div className="rounded-[24px] bg-white px-4 py-1 shadow-soft">
              {favourites.map((item) => (
                <ProductRow
                  key={item.id}
                  item={item}
                  qty={qtyFor(item.id)}
                  onAdd={addItem}
                  onDecrease={(product) => bumpQty(product.id, -1)}
                  favourite
                  onToggleFavourite={toggle}
                />
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between rounded-2xl border border-dashed border-black/15 px-4 py-3">
              <p className="text-[10px] font-medium text-brand-muted">
                {STRINGS.favourites.emptyText}
              </p>
              <button
                type="button"
                onClick={() => navigate('/explore')}
                className="font-display min-h-9 shrink-0 text-[10px] uppercase tracking-[0.08em] text-brand-red"
              >
                {STRINGS.common.seeAll}
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
