import { useId } from 'react';

export default function TakeawayBox({ shopName = 'KASHI', className = '' }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return (
    <div className={`relative ${className}`} role="img" aria-label="Fresh takeaway box ready for pickup">
      <svg
        viewBox="0 0 340 320"
        className="h-auto w-full overflow-visible drop-shadow-[0_26px_30px_rgba(80,0,10,0.35)]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={`paper-${id}`} x1="120" y1="130" x2="260" y2="290" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFFDF7" />
            <stop offset="0.6" stopColor="#FFF8E7" />
            <stop offset="1" stopColor="#E9D7B8" />
          </linearGradient>
          <linearGradient id={`side-${id}`} x1="252" y1="140" x2="252" y2="278" gradientUnits="userSpaceOnUse">
            <stop stopColor="#EEDBB9" />
            <stop offset="1" stopColor="#CDB78E" />
          </linearGradient>
          <linearGradient id={`inside-${id}`} x1="170" y1="104" x2="170" y2="165" gradientUnits="userSpaceOnUse">
            <stop stopColor="#5B0A11" />
            <stop offset="1" stopColor="#940014" />
          </linearGradient>
        </defs>

        <ellipse cx="174" cy="292" rx="112" ry="18" fill="#74000F" opacity="0.55" />
        <circle cx="170" cy="156" r="118" fill="#9E0014" opacity="0.38" />
        <circle cx="170" cy="156" r="118" stroke="#FFF8E7" strokeOpacity="0.18" strokeDasharray="2 8" />

        <path d="M76 124L237 102L275 132L101 155L76 124Z" fill="#E5CEAA" />
        <path d="M101 155L275 132L263 145L113 169L101 155Z" fill="#B99C70" opacity="0.6" />
        <path d="M101 155L263 145L247 271L106 287L88 264L101 155Z" fill={`url(#paper-${id})`} />
        <path d="M263 145L281 168L263 287L247 271L263 145Z" fill={`url(#side-${id})`} />
        <path d="M76 124L237 102L257 117L91 139L76 124Z" fill="#FFFDF7" />
        <path d="M91 139L257 117L275 132L101 155L91 139Z" fill={`url(#inside-${id})`} />
        <path d="M102 149L259 127" stroke="#FFB49C" strokeOpacity="0.35" strokeWidth="3" />
        <path d="M106 287L103 276C102 269 108 263 115 264L236 251" stroke="#C5AA7D" strokeWidth="1.4" opacity="0.45" />
        <path d="M247 271L264 287" stroke="#B99C70" strokeWidth="1.2" opacity="0.4" />

        <g transform="rotate(-2.8 175 215)">
          <rect x="122" y="181" width="105" height="76" rx="5" fill="#C8001A" />
          <rect x="127" y="186" width="95" height="66" rx="3" stroke="#FFF8E7" strokeOpacity="0.55" />
          <text
            x="174.5"
            y="213"
            textAnchor="middle"
            fill="#FFF8E7"
            fontFamily="Anton, Impact, sans-serif"
            fontSize="21"
            letterSpacing="0.5"
          >
            {String(shopName).slice(0, 10).toUpperCase()}
          </text>
          <path d="M146 222H204" stroke="#FFF8E7" strokeOpacity="0.4" />
          <text
            x="174.5"
            y="238"
            textAnchor="middle"
            fill="#FFF8E7"
            fontFamily="'DM Sans', sans-serif"
            fontSize="6.5"
            fontWeight="700"
            letterSpacing="2"
          >
            HOT &amp; FRESH
          </text>
        </g>

        <g stroke="#FFF8E7" strokeLinecap="round" strokeWidth="2.5" opacity="0.7">
          <path d="M139 78c-7-9 7-13 0-22" />
          <path d="M173 69c-7-9 7-13 0-22" />
          <path d="M207 78c-7-9 7-13 0-22" />
        </g>
        <g fill="#FFF8E7" opacity="0.8">
          <path d="M64 100l3 8 8 3-8 3-3 8-3-8-8-3 8-3 3-8Z" />
          <path d="M284 238l2 6 6 2-6 2-2 6-2-6-6-2 6-2 2-6Z" />
        </g>
        <path d="M74 77c7-14 18-23 33-27" stroke="#FFF8E7" strokeOpacity="0.35" strokeWidth="1.2" strokeDasharray="2 5" />
        <path d="M272 200c9 11 13 24 12 39" stroke="#FFF8E7" strokeOpacity="0.3" strokeWidth="1.2" strokeDasharray="2 5" />
      </svg>
    </div>
  );
}
