const POSTER_FALLBACK = '/assets/images/fallback-poster.svg';
const HERO_FALLBACK = '/assets/images/hero-fallback.svg';

export default function ImageWithFallback({ src, alt = '', className, hero = false, loading = 'lazy', ...props }) {
  const fallback = hero ? HERO_FALLBACK : POSTER_FALLBACK;
  return (
    <img
      src={src || fallback}
      alt={alt}
      className={className}
      loading={hero ? 'eager' : loading}
      onError={(event) => {
        const image = event.currentTarget;
        if (image.dataset.fallbackApplied === 'true') return;
        image.dataset.fallbackApplied = 'true';
        image.src = fallback;
      }}
      {...props}
    />
  );
}
