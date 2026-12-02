import { forwardRef } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';

const SearchPill = forwardRef(function SearchPill(
  {
    value,
    onChange,
    placeholder = 'Search for bit bites',
    onFilterClick,
    filterActive = false,
    className = '',
    ariaLabel = 'Search the menu',
    onSubmit,
  },
  ref,
) {
  return (
    <form
      className={`flex h-14 items-center gap-2 rounded-full bg-brand-black px-2 pl-5 text-white shadow-card ${className}`}
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit?.();
      }}
      role="search"
    >
      <Search size={19} className="shrink-0 text-brand-cream" strokeWidth={2.2} aria-hidden="true" />
      <input
        ref={ref}
        type="search"
        value={value}
        onChange={(event) => onChange?.(event.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        autoComplete="off"
        className="h-full min-w-0 flex-1 bg-transparent text-[13px] font-medium text-white placeholder:text-white/50 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {onFilterClick ? (
        <button
          type="button"
          onClick={onFilterClick}
          className={`grid h-11 w-11 shrink-0 place-items-center rounded-full transition-colors ${
            filterActive ? 'bg-brand-cream text-brand-red' : 'bg-white/10 text-brand-cream hover:bg-white/20'
          }`}
          aria-label="Open filters"
          aria-expanded={filterActive}
        >
          <SlidersHorizontal size={17} strokeWidth={2.3} aria-hidden="true" />
        </button>
      ) : (
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/10">
          <SlidersHorizontal size={17} strokeWidth={2.3} aria-hidden="true" />
        </span>
      )}
    </form>
  );
});

export default SearchPill;
