import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Clock3, Sparkles } from 'lucide-react';
import HeroHeader from '../components/customer/HeroHeader';
import Carousel from '../components/customer/Carousel';
import ProductCard from '../components/customer/ProductCard';
import { ProductCardSkeleton } from '../components/ui/Skeleton';
import { useMenu } from '../hooks/useMenu';
import { useSettings } from '../hooks/useSettings';
import { useCartStore } from '../store/useCartStore';
import { useFavStore } from '../store/useFavStore';
import { useUIStore } from '../store/useUIStore';
import DoodlePattern from '../components/ui/DoodlePattern';
import { formatCurrency } from '../utils/format';
import { STRINGS } from '../config/strings';

export default function CustomerHome() {
  const navigate = useNavigate();
  const { menu, loading } = useMenu();
  const { settings } = useSettings();
  const items = useCartStore((state) => state.items);
  const addItem = useCartStore((state) => state.addItem);
  const bumpQty = useCartStore((state) => state.bumpQty);
  const lastOrderToken = useCartStore((state) => state.lastOrderToken);
  const favouriteIds = useFavStore((state) => state.ids);
  const toggleFavourite = useFavStore((state) => state.toggle);
  const setMenuOpen = useUIStore((state) => state.setMenuOpen);

  const recommended = useMemo(
    () =>
      [...menu]
        .sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0))
        .slice(0, 8),
    [menu],
  );

  const qtyFor = (id) => items.find((entry) => entry.id === id)?.qty || 0;
  const openMenu = () => setMenuOpen(true);

  return (
    <div className="min-h-full bg-brand-cream pb-28">
      <HeroHeader
        settings={settings}
        onMenu={openMenu}
        onSearch={() => navigate('/explore')}
        onFavorites={() => navigate('/favorites')}
        onExplore={() => navigate('/explore')}
      />

      <main className="px-5">
        {lastOrderToken ? (
          <button
            type="button"
            onClick={() => navigate(`/track/${lastOrderToken}`)}
            className="mt-4 flex w-full items-center gap-3 rounded-[18px] border border-black/[0.07] bg-white px-3.5 py-3 text-left shadow-soft transition-colors hover:border-brand-red/40"
          >
            <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-red/10 text-brand-red">
              <Clock3 size={16} strokeWidth={2.2} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[8px] font-bold uppercase tracking-[0.16em] text-brand-muted">
                {STRINGS.tracking.lastOrderHint}
              </span>
              <span className="font-display mt-0.5 block text-[15px] uppercase leading-none">
                #{lastOrderToken}
              </span>
            </span>
            <span className="font-display inline-flex items-center gap-1 text-[9px] uppercase tracking-[0.08em] text-brand-red">
              {STRINGS.tracking.live} <ArrowRight size={13} aria-hidden="true" />
            </span>
          </button>
        ) : null}

        <Carousel
          className="mt-6"
          id="recommended"
          title={STRINGS.home.recommended}
          subtitle={STRINGS.home.recommendedSub}
          actionLabel={STRINGS.common.seeAll}
          onAction={() => navigate('/explore')}
        >
          {loading ? (
            <>
              <ProductCardSkeleton />
              <ProductCardSkeleton />
              <ProductCardSkeleton />
            </>
          ) : (
            recommended.map((item) => (
              <ProductCard
                key={item.id}
                item={item}
                qty={qtyFor(item.id)}
                onAdd={(product) => addItem(product)}
                onDecrease={(product) => bumpQty(product.id, -1)}
                favourite={favouriteIds.includes(item.id)}
                onToggleFavourite={toggleFavourite}
              />
            ))
          )}
        </Carousel>

        <section className="relative mt-4 overflow-hidden rounded-[28px] bg-brand-black px-5 py-6 text-brand-cream">
          <DoodlePattern className="text-white opacity-[0.16]" />
          <div className="relative z-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-red px-3 py-1 text-[9px] font-bold uppercase tracking-[0.13em]">
              <Sparkles size={11} aria-hidden="true" /> {STRINGS.home.cravingKicker}
            </span>
            <h2 className="font-display mt-3 max-w-[250px] text-[33px] leading-[0.91]">
              {STRINGS.home.cravingTitle}
            </h2>
            <p className="mt-2 max-w-[220px] text-[11px] leading-relaxed text-brand-cream/60">
              {STRINGS.home.cravingText}
            </p>
            <button
              type="button"
              onClick={() => navigate('/explore')}
              className="font-display mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-brand-cream px-4 text-[11px] uppercase tracking-[0.08em] text-brand-black transition-colors hover:bg-brand-red hover:text-brand-cream"
            >
              {STRINGS.home.browse} <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
          <div className="absolute -bottom-8 -right-1 z-10 h-[150px] w-[130px] -rotate-6 rounded-[45px_45px_18px_18px] bg-brand-red/90 p-3">
            <span className="font-display grid h-full place-items-center text-center text-[19px] leading-[0.9] text-brand-cream">
              EAT
              <br />
              LOUD
              <br />
              <span className="text-[36px]">✦</span>
            </span>
          </div>
        </section>

        <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-dashed border-black/15 px-4 py-3">
          <p className="text-[10px] font-medium leading-snug text-brand-muted">
            {STRINGS.home.tapHint}
          </p>
          <span className="font-display shrink-0 text-[14px] text-brand-red">
            {formatCurrency(recommended[0]?.price || 0)}+
          </span>
        </div>
      </main>
    </div>
  );
}
