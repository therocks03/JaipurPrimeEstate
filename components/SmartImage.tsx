import Image from 'next/image';

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1582407947304-fd86f028f716?w=1200&q=80';

const SUPABASE_HOST = (() => {
  try {
    const raw = process.env.NEXT_PUBLIC_SUPABASE_URL;
    return raw ? new URL(raw).hostname : '';
  } catch {
    return '';
  }
})();

function normalizeImageSrc(src: string): string {
  const trimmed = (src || '').trim();
  if (!trimmed) return FALLBACK_IMG;
  if (trimmed.startsWith('//')) return `https:${trimmed}`;
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const u = new URL(trimmed);
    if (u.protocol === 'https:' || u.protocol === 'http:') return trimmed;
    return FALLBACK_IMG;
  } catch {
    return FALLBACK_IMG;
  }
}

function isAllowedOptimizedHost(src: string): boolean {
  if (src.startsWith('/')) return true;
  try {
    const u = new URL(src);
    if (u.protocol !== 'https:') return false;
    if (u.hostname === 'images.unsplash.com') return true;
    if (
      SUPABASE_HOST &&
      u.hostname === SUPABASE_HOST &&
      u.pathname.startsWith('/storage/v1/object/public/')
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export default function SmartImage({
  src,
  alt,
  sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
  className = '',
  eager = false,
}: {
  src: string;
  alt: string;
  sizes?: string;
  className?: string;
  eager?: boolean;
}) {
  const safeSrc = normalizeImageSrc(src);
  const optimized = isAllowedOptimizedHost(safeSrc);

  return (
    <Image
      src={safeSrc}
      alt={alt}
      fill
      sizes={sizes}
      unoptimized={!optimized}
      loading={eager ? 'eager' : undefined}
      fetchPriority={eager ? 'high' : undefined}
      className={`object-cover ${className}`}
    />
  );
}