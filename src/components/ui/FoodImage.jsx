import { useEffect, useState } from 'react';
import { DEFAULT_CATEGORY_THEME, CATEGORY_THEMES } from '../../config/theme';

function isVideoSource(src = '') {
  return /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(String(src));
}

export default function FoodImage({
  src,
  alt = '',
  category = 'Specials',
  className = '',
  imageClassName = '',
  loading = 'lazy',
  eager = false,
}) {
  const [failed, setFailed] = useState(!src);
  const [loaded, setLoaded] = useState(false);
  const theme = CATEGORY_THEMES[category] || DEFAULT_CATEGORY_THEME;
  const video = isVideoSource(src);

  useEffect(() => {
    setFailed(!src);
    setLoaded(false);
  }, [src]);

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${theme.gradient} ${className}`}
      role={failed ? 'img' : undefined}
      aria-label={failed ? `${alt} illustration` : undefined}
    >
      {!failed && src ? (
        video ? (
          <video
            src={src}
            aria-label={alt}
            autoPlay
            muted
            loop
            playsInline
            preload={eager ? 'auto' : 'metadata'}
            onError={() => setFailed(true)}
            onLoadedData={() => setLoaded(true)}
            className={`h-[118%] w-full origin-top object-cover object-[center_15%] transition-opacity duration-500 ${
              loaded ? 'opacity-100' : 'opacity-0'
            } ${imageClassName}`}
          />
        ) : (
          <img
            src={src}
            alt={alt}
            loading={eager ? 'eager' : loading}
            decoding="async"
            onError={() => setFailed(true)}
            onLoad={() => setLoaded(true)}
            className={`h-full w-full object-cover transition-opacity duration-500 ${
              loaded ? 'opacity-100' : 'opacity-0'
            } ${imageClassName}`}
          />
        )
      ) : null}
      {!loaded || failed ? (
        <div className="absolute inset-0 grid place-items-center overflow-hidden">
          <span
            className={`select-none text-[clamp(28px,35%,80px)] drop-shadow-[0_8px_0_rgba(0,0,0,0.06)] ${
              !failed && src ? 'opacity-50 blur-[1px]' : ''
            }`}
            aria-hidden="true"
          >
            {theme.emoji}
          </span>
          <span className="absolute -bottom-8 -right-6 h-24 w-24 rounded-full border-[10px] border-white/20" />
          <span className="absolute -left-5 top-4 h-10 w-10 rotate-12 rounded-2xl border border-white/25" />
        </div>
      ) : null}
    </div>
  );
}
