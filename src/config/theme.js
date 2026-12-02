// Central design tokens also exposed to non-Tailwind contexts (QR posters, SVG, print).
export const BRAND = {
  red: '#C8001A',
  redDark: '#9E0014',
  cream: '#FFF8E7',
  black: '#111111',
  white: '#FFFFFF',
  muted: '#6B6B6B',
  sand: '#F1E7D3',
};

export const STATUS_TONES = {
  pending: {
    label: 'New',
    dot: 'bg-amber-500',
    pill: 'bg-amber-100 text-amber-950',
    border: 'border-amber-300',
    text: 'text-amber-700',
    hex: '#D97706',
  },
  preparing: {
    label: 'Preparing',
    dot: 'bg-orange-500',
    pill: 'bg-orange-100 text-orange-950',
    border: 'border-orange-300',
    text: 'text-orange-700',
    hex: '#EA580C',
  },
  ready: {
    label: 'Ready',
    dot: 'bg-emerald-600',
    pill: 'bg-emerald-100 text-emerald-950',
    border: 'border-emerald-300',
    text: 'text-emerald-700',
    hex: '#059669',
  },
  completed: {
    label: 'Completed',
    dot: 'bg-brand-black',
    pill: 'bg-brand-black text-brand-cream',
    border: 'border-black/15',
    text: 'text-brand-black',
    hex: '#111111',
  },
  cancelled: {
    label: 'Cancelled',
    dot: 'bg-slate-400',
    pill: 'bg-slate-100 text-slate-600',
    border: 'border-slate-300',
    text: 'text-slate-500',
    hex: '#94A3B8',
  },
};

export const CATEGORY_THEMES = {
  'Snacks/Chaat': {
    emoji: '🥟',
    gradient: 'from-[#F6B84A] via-[#EE8F2D] to-[#C8001A]',
    soft: 'bg-[#FFF0D6]',
  },
  Sweets: {
    emoji: '🍮',
    gradient: 'from-[#F7C982] via-[#E8A451] to-[#A85C24]',
    soft: 'bg-[#FBEBD4]',
  },
  Drinks: {
    emoji: '🥤',
    gradient: 'from-[#7DC8B5] via-[#3E9F8C] to-[#126B61]',
    soft: 'bg-[#E4F4EE]',
  },
  Specials: {
    emoji: '🍛',
    gradient: 'from-[#F1846F] via-[#D94A36] to-[#8E0A17]',
    soft: 'bg-[#FFE5DC]',
  },
};

export const DEFAULT_CATEGORY_THEME = {
  emoji: '🍽️',
  gradient: 'from-[#D6C4A7] via-[#B9A487] to-[#6B5D49]',
  soft: 'bg-[#F3EAD9]',
};

export const FONT_STACKS = {
  display: "'Anton', 'Bowlby One', 'Archivo Black', Impact, sans-serif",
  body: "'DM Sans', Inter, system-ui, sans-serif",
  mono: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
};
