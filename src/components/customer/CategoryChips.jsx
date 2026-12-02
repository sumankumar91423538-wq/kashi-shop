import Chip from '../ui/Chip';
import { STRINGS } from '../../config/strings';

export default function CategoryChips({ categories = [], selected = 'All', onSelect, className = '' }) {
  const options = ['All', ...categories];
  return (
    <div
      className={`no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-1 ${className}`}
      role="group"
      aria-label="Menu categories"
    >
      {options.map((category) => (
        <Chip
          key={category}
          active={selected === category}
          onClick={() => onSelect?.(category)}
          className="shrink-0 px-4 text-[10px]"
          ariaLabel={`Show ${category}`}
        >
          {category === 'All' ? STRINGS.common.all : category}
        </Chip>
      ))}
    </div>
  );
}
