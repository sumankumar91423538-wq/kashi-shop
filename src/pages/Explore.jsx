import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Heart, Menu, SearchX, SlidersHorizontal } from 'lucide-react';
import SearchPill from '../components/ui/SearchPill';
import CategoryChips from '../components/customer/CategoryChips';
import Carousel from '../components/customer/Carousel';
import ProductCard from '../components/customer/ProductCard';
import ProductRow from '../components/customer/ProductRow';
import EmptyState from '../components/ui/EmptyState';
import PillButton from '../components/ui/PillButton';
import { ProductCardSkeleton, RowSkeleton } from '../components/ui/Skeleton';
import { useMenu } from '../hooks/useMenu';
import { useOrders } from '../hooks/useOrders';
import { useCartStore } from '../store/useCartStore';
import { useFavStore } from '../store/useFavStore';
import { useUIStore } from '../store/useUIStore';
import { CATEGORY_ORDER } from '../config/constants';
import { STRINGS } from '../config/strings';

export default function Explore() {
  const navigate = useNavigate();
  const { menu, loading } = useMenu();
  const { orders } = useOrders();
  const items = useCartStore((state) => state.items);
  const addItem = useCartStore((state) => state.addItem);
  const bumpQty = useCartStore((state) => state.bumpQty);
  const favouriteIds = useFavStore((state) => state.ids);
  const toggleFavourite = useFavStore((state) => state.toggle);
  const setMenuOpen = useUIStore((state) => state.setMenuOpen);

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [showAll, setShowAll] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [vegOnly, setVegOnly] = useState(false);
  const [availableOnly, setAvailableOnly] = useState(false);
  const searchRef = useRef(null);

  const categories = useMemo(() => {
    const present = [...new Set(menu.map((item) => item.category))];
    return CATEGORY_ORDER.filter((item) => present.includes(item)).concat(
      present.filter((item) => !CATEGORY_ORDER.includes(item)).sort(),
    );
  }, [menu]);

  const filtering = query.trim() !== '' || category !== 'All' || vegOnly || availableOnly;
  const listMode = showAll || query.trim() !== '';

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return menu
      .filter((item) => (category === 'All' ? true : item.category === category))
      .filter((item) => (vegOnly ? item.veg : true))
      .filter((item) => (availableOnly ? item.available : true))
      .filter((item) =>
        search
          ? `${item.name} ${item.description} ${item.category}`.toLowerCase().includes(search)
          : true,
      );
  }, [availableOnly, category, menu, query, vegOnly]);

  const popularity = useMemo(() => {
    const counts = new Map();
    orders
      .filter((order) => order.status !== 'cancelled')
      .forEach((order) => {
        (order.items || []).forEach((line) => {
          counts.set(line.id, (counts.get(line.id) || 0) + Number(line.qty || 0));
        });
      });
    return counts;
  }, [orders]);

  const featured = useMemo(
    () => [...filtered].sort((a, b) => Number(b.rating) - Number(a.rating)).slice(0, 8),
    [filtered],
  );
  const nearHeart = useMemo(
    () =>
      [...filtered]
        .sort((a, b) => {
          const orderDelta = (popularity.get(b.id) || 0) - (popularity.get(a.id) || 0);
          return orderDelta || Number(b.rating) - Number(a.rating);
        })
        .slice(0, 8),
    [filtered, popularity],
  );

  const qtyFor = (id) => items.find((entry) => entry.id === id)?.qty || 0;
  const clearFilters = () => {
    setVegOnly(false);
    setAvailableOnly(false);
    setCategory('All');
    setQuery('');
    setShowAll(true);
  };

  const cardProps = (item) => ({
    item,
    qty: qtyFor(item.id),
    onAdd: addItem,
    onDecrease: (product) => bumpQty(product.id, -1),
    favourite: favouriteIds.includes(item.id),
    onToggleFavourite: toggleFavourite,
  });

  return (
    <div className="min-h-full bg-brand-cream pb-28">
      <header className="flex items-center justify-between gap-3 px-5 pb-3 pt-9 md:pt-11">
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          className="grid h-11 w-11 place-items-center rounded-full border border-black/10 bg-white/60"
          aria-label={STRINGS.menu.openLabel}
        >
          <Menu size={21} strokeWidth={2.1} aria-hidden="true" />
        </button>
        <div className="text-center">
          <p className="font-display text-[8px] uppercase tracking-[0.22em] text-brand-red">
            {STRINGS.home.openBadge}
          </p>
          <h1 className="font-display mt-0.5 text-[30px] leading-none">{STRINGS.explore.title}</h1>
        </div>
        <button
          type="button"
          onClick={() => navigate('/favorites')}
          className="grid h-11 w-11 place-items-center rounded-full border border-black/10 bg-white/60"
          aria-label={STRINGS.home.favouritesLabel}
        >
          <Heart size={20} strokeWidth={2} aria-hidden="true" />
        </button>
      </header>

      <div className="px-5">
        <SearchPill
          ref={searchRef}
          value={query}
          onChange={setQuery}
          placeholder={STRINGS.explore.searchPlaceholder}
          onFilterClick={() => setFiltersOpen((open) => !open)}
          filterActive={filtersOpen || vegOnly || availableOnly}
        />

        <AnimatePresence initial={false}>
          {filtersOpen ? (
            <motion.div
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: 'auto', marginTop: 10 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              className="overflow-hidden"
            >
              <div className="rounded-[20px] border border-black/10 bg-white p-3 shadow-soft">
                <div className="mb-2 flex items-center justify-between">
                  <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-brand-muted">
                    <SlidersHorizontal size={12} aria-hidden="true" /> {STRINGS.explore.filters}
                  </p>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="text-[9px] font-bold uppercase tracking-[0.09em] text-brand-red underline underline-offset-4"
                  >
                    {STRINGS.explore.clearFilters}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setVegOnly((value) => !value)}
                    aria-pressed={vegOnly}
                    className={`min-h-10 rounded-full border px-4 text-[10px] font-bold uppercase tracking-wide transition-colors ${
                      vegOnly
                        ? 'border-emerald-700 bg-emerald-700 text-white'
                        : 'border-black/10 bg-brand-cream text-brand-black'
                    }`}
                  >
                    {STRINGS.explore.vegOnly}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAvailableOnly((value) => !value)}
                    aria-pressed={availableOnly}
                    className={`min-h-10 rounded-full border px-4 text-[10px] font-bold uppercase tracking-wide transition-colors ${
                      availableOnly
                        ? 'border-brand-black bg-brand-black text-brand-cream'
                        : 'border-black/10 bg-brand-cream text-brand-black'
                    }`}
                  >
                    {STRINGS.explore.inStockOnly}
                  </button>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <CategoryChips
          categories={categories}
          selected={category}
          onSelect={(next) => {
            setCategory(next);
            setShowAll(true);
          }}
          className="mt-4"
        />
      </div>

      <main className="px-5 pt-5">
        {loading ? (
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-[25px]">{STRINGS.explore.featured}</h2>
            </div>
            <div className="no-scrollbar -mx-5 flex gap-3 overflow-hidden px-5">
              <ProductCardSkeleton />
              <ProductCardSkeleton />
            </div>
            <div className="mt-6">
              <RowSkeleton />
              <RowSkeleton />
              <RowSkeleton />
            </div>
          </div>
        ) : !filtered.length ? (
          <EmptyState
            icon={SearchX}
            title={STRINGS.explore.noResultsTitle}
            text={STRINGS.explore.noResultsText}
            action={
              <PillButton variant="black" onClick={clearFilters}>
                {STRINGS.explore.clearFilters}
              </PillButton>
            }
          />
        ) : listMode ? (
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            aria-labelledby="all-items-title"
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                {showAll ? (
                  <button
                    type="button"
                    onClick={() => setShowAll(false)}
                    className="grid h-10 w-10 place-items-center rounded-full border border-black/10 bg-white"
                    aria-label={STRINGS.explore.backExplore}
                  >
                    <ArrowLeft size={17} aria-hidden="true" />
                  </button>
                ) : null}
                <div>
                  <h2 id="all-items-title" className="font-display text-[26px] leading-none">
                    {query ? STRINGS.common.search : STRINGS.explore.allItems}
                  </h2>
                  <p className="mt-1 text-[9px] font-medium uppercase tracking-[0.12em] text-brand-muted">
                    {filtered.length} {STRINGS.common.items} · {category}
                  </p>
                </div>
              </div>
              {showAll ? (
                <span className="rounded-full bg-brand-black px-3 py-1.5 font-display text-[9px] uppercase tracking-[0.1em] text-brand-cream">
                  {STRINGS.explore.backExplore}
                </span>
              ) : null}
            </div>
            <div className="rounded-[24px] bg-white px-4 py-1 shadow-soft">
              {filtered.map((item) => (
                <ProductRow key={item.id} {...cardProps(item)} />
              ))}
            </div>
          </motion.section>
        ) : (
          <div className="space-y-7">
            <Carousel
              id="featured"
              title={STRINGS.explore.featured}
              subtitle={STRINGS.explore.featuredSub}
              actionLabel={STRINGS.common.seeAll}
              onAction={() => setShowAll(true)}
            >
              {featured.map((item) => (
                <ProductCard key={item.id} {...cardProps(item)} />
              ))}
            </Carousel>

            <Carousel
              id="near-heart"
              title={STRINGS.explore.nearHeart}
              subtitle={STRINGS.explore.nearHeartSub}
              actionLabel={STRINGS.common.seeAll}
              onAction={() => setShowAll(true)}
            >
              {nearHeart.map((item) => (
                <ProductCard key={item.id} {...cardProps(item)} compact />
              ))}
            </Carousel>

            {filtering && !filtered.length ? (
              <EmptyState
                title={STRINGS.explore.noResultsTitle}
                text={STRINGS.explore.noResultsText}
              />
            ) : null}

            <div className="flex items-center gap-3 rounded-[22px] border border-black/10 bg-white px-4 py-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-red text-brand-cream">
                <Heart size={17} fill="currentColor" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-[14px] uppercase leading-none">
                  {STRINGS.explore.nearHeart}
                </p>
                <p className="mt-1 line-clamp-1 text-[9px] text-brand-muted">
                  {STRINGS.explore.nearHeartSub}
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/favorites')}
                className="font-display shrink-0 text-[9px] uppercase tracking-[0.08em] text-brand-red"
              >
                {STRINGS.common.seeAll}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
