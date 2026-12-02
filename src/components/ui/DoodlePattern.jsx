import { useId } from 'react';

function LineFood({ shape, x = 0, y = 0, scale = 1, rotate = 0 }) {
  const paths = {
    burger: (
      <>
        <path d="M3 24c1-11 9-17 19-17s18 6 19 17" />
        <path d="M3 24h38" />
        <path d="M5 30c3-3 6 3 9 0s6 3 9 0 6 3 9 0 4 2 6 0" />
        <path d="M7 36h30c1 0 2 1 2 2v4c0 2-1 3-3 3H8c-2 0-3-1-3-3v-4c0-1 1-2 2-2Z" />
        <path d="M12 13l1.5 2M22 10l1.5 2M32 13l1.5 2" />
      </>
    ),
    fries: (
      <>
        <path d="M10 23h32l-4 26H14L10 23Z" />
        <path d="M16 23V9M24 23V5M32 23V8M38 23v-11" />
        <path d="M23 14h11M14 31h24" />
      </>
    ),
    pizza: (
      <>
        <path d="M4 7c15-7 32-1 39 3L24 48 4 7Z" />
        <circle cx="17" cy="17" r="2.4" />
        <circle cx="29" cy="22" r="2.4" />
        <circle cx="22" cy="31" r="2.2" />
        <path d="M5 8c14-6 27-2 36 2" />
      </>
    ),
    chicken: (
      <>
        <path d="M29 7c7-5 16 4 11 11-2 3-5 5-8 6L20 36c-7 3-14-4-10-10 2-3 5-5 8-6L29 7Z" />
        <path d="M17 37c-3 4-7 4-10 1s-2-7 1-9c3-2 6-1 8 1" />
        <path d="M3 43l5-5M8 46l5-5" />
      </>
    ),
    cup: (
      <>
        <path d="M13 14h28l-4 31H17L13 14Z" />
        <path d="M11 14h32M25 6h9l-2 13M20 29c5 3 11 3 16 0" />
      </>
    ),
    donut: (
      <>
        <circle cx="24" cy="24" r="19" />
        <circle cx="24" cy="24" r="7" />
        <path d="M8 19c3-5 7 1 10-4s6 3 10-1 7 3 11 1M12 33c4-4 8 2 12-1s7 3 11 0" />
      </>
    ),
    sparkle: (
      <>
        <path d="M24 2v12M24 34v12M2 24h12M34 24h12M9 9l7 7M32 32l7 7M39 9l-7 7M16 32l-7 7" />
        <circle cx="24" cy="24" r="3" />
      </>
    ),
  };
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {paths[shape]}
    </g>
  );
}

export default function DoodlePattern({
  className = 'text-white opacity-[0.18]',
  withGradient = false,
}) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return (
    <svg
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 900 900"
    >
      <defs>
        <pattern id={`doodle-${id}`} width="300" height="280" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">
          <LineFood shape="burger" x="22" y="20" scale="1.3" rotate="-8" />
          <LineFood shape="fries" x="166" y="24" scale="1.15" rotate="9" />
          <LineFood shape="pizza" x="258" y="110" scale="1.1" rotate="14" />
          <LineFood shape="chicken" x="58" y="132" scale="1.2" rotate="-13" />
          <LineFood shape="cup" x="158" y="190" scale="0.9" rotate="8" />
          <LineFood shape="donut" x="226" y="206" scale="0.95" rotate="-8" />
          <LineFood shape="sparkle" x="106" y="86" scale="0.5" rotate="0" />
          <LineFood shape="sparkle" x="286" y="38" scale="0.42" rotate="0" />
        </pattern>
        {withGradient ? (
          <radialGradient id={`fade-${id}`} cx="50%" cy="40%" r="75%">
            <stop offset="0%" stopColor="white" stopOpacity="0.28" />
            <stop offset="100%" stopColor="white" stopOpacity="0.05" />
          </radialGradient>
        ) : null}
      </defs>
      <rect width="900" height="900" fill={`url(#doodle-${id})`} />
      {withGradient ? <rect width="900" height="900" fill={`url(#fade-${id})`} /> : null}
    </svg>
  );
}

const stripShapes = [
  ['burger', 2, 4, 1.45, -4],
  ['fries', 82, 5, 1.35, 5],
  ['pizza', 160, 3, 1.4, 8],
  ['chicken', 235, 5, 1.35, -7],
  ['cup', 315, 8, 1.25, 3],
  ['donut', 390, 7, 1.3, -4],
  ['sparkle', 462, 18, 0.8, 0],
];

export function DoodleStrip({ className = '', light = false, repeat = 3 }) {
  return (
    <div
      className={`pointer-events-none overflow-hidden ${light ? 'text-white/80' : 'text-brand-black'} ${className}`}
      aria-hidden="true"
    >
      <div className="flex w-max animate-ticker items-center">
        {Array.from({ length: repeat }).map((_, rowIndex) => (
          <svg
            key={rowIndex}
            viewBox="0 0 520 72"
            className="h-[58px] w-[520px] shrink-0 opacity-85"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {stripShapes.map(([shape, x, y, scale, rotate]) => (
              <LineFood key={`${shape}-${x}`} shape={shape} x={x} y={y} scale={scale} rotate={rotate} />
            ))}
          </svg>
        ))}
      </div>
    </div>
  );
}
