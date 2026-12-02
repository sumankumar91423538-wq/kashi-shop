import { Heart, Menu, Search, Sparkles } from 'lucide-react';
import FoodImage from '../ui/FoodImage';
import { STRINGS } from '../../config/strings';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=1200&q=85';

function IconButton({ label, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-brand-cream/95 text-brand-black shadow-card backdrop-blur-md transition-transform hover:scale-105 active:scale-95"
      aria-label={label}
    >
      {children}
    </button>
  );
}

export default function HeroHeader({ settings, onMenu, onSearch, onFavorites, onExplore }) {
  const headline = settings?.heroHeadline || STRINGS.home.recommended;
  const shopName = settings?.shopName || STRINGS.common.shopFallback;
  return (
    <section className="relative -mx-0 overflow-hidden rounded-b-[34px] bg-brand-red" aria-label="Shop hero">
      <div className="relative h-[462px] overflow-hidden rounded-b-[34px]">
        <FoodImage
          src={HERO_IMAGE}
          alt="Fresh Indian street food"
          category="Snacks/Chaat"
          eager
          className="absolute inset-0 h-full w-full"
          imageClassName="scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-brand-black/40 via-brand-black/5 to-brand-black/85" />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-red/20 via-transparent to-brand-black/10" />
        <div className="grain" />

        <header className="absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 px-4 pt-8 md:pt-10">
          <IconButton label={STRINGS.menu.openLabel} onClick={onMenu}>
            <Menu size={21} strokeWidth={2.2} aria-hidden="true" />
          </IconButton>
          <div className="min-w-0 flex-1 pt-1 text-center">
            <p className="font-display truncate text-[13px] uppercase tracking-[0.18em] text-brand-cream">
              {shopName}
            </p>
            <span className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-brand-cream/15 px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.17em] text-brand-cream backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_0_3px_rgba(52,211,153,0.2)]" />
              {STRINGS.home.openBadge}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <IconButton label={STRINGS.home.searchLabel} onClick={onSearch}>
              <Search size={20} strokeWidth={2.2} aria-hidden="true" />
            </IconButton>
            <IconButton label={STRINGS.home.favouritesLabel} onClick={onFavorites}>
              <Heart size={20} strokeWidth={2.2} aria-hidden="true" />
            </IconButton>
          </div>
        </header>

        <div className="absolute inset-x-0 bottom-0 z-20 px-5 pb-7">
          <p className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-brand-black px-3 py-1.5 font-display text-[9px] uppercase tracking-[0.17em] text-brand-cream">
            <Sparkles size={11} className="text-[#F6B84A]" aria-hidden="true" />
            {STRINGS.home.heroKicker}
          </p>
          <h1
            className="font-display max-w-[365px] text-balance text-[clamp(45px,12.8vw,58px)] uppercase leading-[0.84] tracking-[-0.02em] text-brand-cream [text-shadow:0_4px_0_rgba(17,17,17,0.16)]"
            onClick={onExplore}
          >
            {headline}
          </h1>
          <p className="mt-3 max-w-[280px] text-[11px] font-medium leading-relaxed text-brand-cream/80">
            {settings?.tagline || STRINGS.splash.kicker}
          </p>
        </div>

        <div className="absolute bottom-7 right-4 z-20 grid h-[76px] w-[76px] -rotate-12 place-items-center rounded-full border border-brand-cream/40 bg-brand-cream text-center text-brand-red shadow-card">
          <span className="font-display text-[10px] uppercase leading-[1.05] tracking-[0.06em]">
            Made
            <br />
            fresh
            <br />
            daily
          </span>
          <span className="absolute inset-1 rounded-full border border-dashed border-brand-red/35" />
        </div>
      </div>
    </section>
  );
}
